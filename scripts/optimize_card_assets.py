"""Validate and optimize the Tarot Major Arcana card assets.

The source PNGs are kept as immutable, high-resolution inputs.  This module
does two related jobs:

* fail closed when ``source-assets/cards`` does not contain the exact 22-card
  inventory;
* emit JPEG copies under ``assets/cards`` at a card-preserving size suitable
  for the Expo bundle.

The command is intentionally dependency-light: Pillow is the only runtime
dependency and is used only by this asset pipeline, not by the app.  Run it
from the repository root with::

    python scripts/optimize_card_assets.py

The command is safe to run repeatedly.  A generated file is replaced only
when its encoded bytes have changed, and the source tree is never opened for
writing.
"""

from __future__ import annotations

import argparse
import hashlib
import io
import os
import sys
import tempfile
from dataclasses import dataclass
from pathlib import Path
from typing import Any, Sequence


STANDARD_CARD_NAMES: tuple[str, ...] = (
    "major_00_fool.png",
    "major_01_magician.png",
    "major_02_high_priestess.png",
    "major_03_empress.png",
    "major_04_emperor.png",
    "major_05_hierophant.png",
    "major_06_lovers.png",
    "major_07_chariot.png",
    "major_08_strength.png",
    "major_09_hermit.png",
    "major_10_wheel_of_fortune.png",
    "major_11_justice.png",
    "major_12_hanged_man.png",
    "major_13_death.png",
    "major_14_temperance.png",
    "major_15_devil.png",
    "major_16_tower.png",
    "major_17_star.png",
    "major_18_moon.png",
    "major_19_sun.png",
    "major_20_judgement.png",
    "major_21_world.png",
)

STANDARD_CARD_SET = frozenset(STANDARD_CARD_NAMES)
TARGET_WIDTH = 768
TARGET_HEIGHT = 1152
JPEG_QUALITY = 88
OUTPUT_EXTENSION = ".jpg"


class AssetValidationError(RuntimeError):
    """Raised when the source inventory cannot be safely processed."""


@dataclass(frozen=True)
class CardAsset:
    """Validated metadata for one source card."""

    name: str
    path: Path
    width: int
    height: int
    size_bytes: int
    sha256: str


@dataclass(frozen=True)
class OutputAsset:
    """Metadata for one generated (or already identical) output card."""

    source_name: str
    path: Path
    width: int
    height: int
    size_bytes: int
    changed: bool


@dataclass(frozen=True)
class PipelineReport:
    """Summary returned by :func:`optimize_cards`."""

    source_cards: tuple[CardAsset, ...]
    output_cards: tuple[OutputAsset, ...]
    input_total_bytes: int
    output_total_bytes: int
    written_count: int
    unchanged_count: int
    jpeg_quality: int


def _image_module() -> Any:
    """Load Pillow lazily so inventory constants remain importable without it."""

    try:
        from PIL import Image
    except ImportError as exc:  # pragma: no cover - depends on the environment
        raise AssetValidationError(
            "Pillow is required to inspect and optimize card images. "
            "Install it in the asset-tool environment with `python -m pip install Pillow`."
        ) from exc
    return Image


def _sha256(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as handle:
        for chunk in iter(lambda: handle.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def _format_bytes(size_bytes: int) -> str:
    value = float(size_bytes)
    for unit in ("B", "KiB", "MiB", "GiB"):
        if value < 1024 or unit == "GiB":
            return f"{value:.2f} {unit}"
        value /= 1024
    return f"{size_bytes} B"


def _ensure_safe_output_path(source_dir: Path, output_dir: Path) -> None:
    """Prevent an accidental output path inside the immutable source tree."""

    source_resolved = source_dir.resolve()
    output_resolved = output_dir.resolve()
    if output_resolved == source_resolved or source_resolved in output_resolved.parents:
        raise AssetValidationError(
            f"Refusing to write outputs inside the source directory: {output_resolved}"
        )


def _inspect_png(path: Path) -> tuple[int, int]:
    """Verify one image as a readable PNG and return its dimensions."""

    Image = _image_module()
    try:
        with Image.open(path) as image:
            if image.format != "PNG":
                raise AssetValidationError(
                    f"{path.name}: expected PNG content, detected {image.format or 'unknown'}"
                )
            image.verify()
        with Image.open(path) as image:
            image.load()
            width, height = image.size
    except AssetValidationError:
        raise
    except Exception as exc:
        raise AssetValidationError(f"{path.name}: unreadable image ({exc})") from exc

    if width <= 0 or height <= 0:
        raise AssetValidationError(f"{path.name}: invalid dimensions {width}x{height}")
    return width, height


def validate_source(source_dir: Path | str) -> tuple[CardAsset, ...]:
    """Validate the exact 22-card source inventory and inspect every image.

    Validation is deliberately strict.  Any extra entry (including preview
    files), missing standard name, duplicate case-insensitive name, duplicate
    file content, non-file entry, corrupt PNG, or non-PNG payload aborts the
    run before an output directory is created.
    """

    source = Path(source_dir)
    if not source.is_dir():
        raise AssetValidationError(f"Source card directory does not exist: {source}")

    entries = sorted(source.iterdir(), key=lambda item: item.name.casefold())
    non_files = [entry.name for entry in entries if not entry.is_file()]
    if non_files:
        raise AssetValidationError(
            "Unexpected non-file entries in source card directory: "
            + ", ".join(non_files)
        )

    actual_names = [entry.name for entry in entries]
    actual_set = set(actual_names)
    missing = [name for name in STANDARD_CARD_NAMES if name not in actual_set]
    extra = [name for name in actual_names if name not in STANDARD_CARD_SET]
    if missing or extra or len(actual_names) != len(STANDARD_CARD_NAMES):
        details: list[str] = []
        if missing:
            details.append("missing=" + ",".join(missing))
        if extra:
            details.append("unexpected=" + ",".join(extra))
        details.append(f"found={len(actual_names)} expected={len(STANDARD_CARD_NAMES)}")
        raise AssetValidationError("Source inventory mismatch (" + "; ".join(details) + ")")

    folded_names: dict[str, list[str]] = {}
    for name in actual_names:
        folded_names.setdefault(name.casefold(), []).append(name)
    duplicate_names = [names for names in folded_names.values() if len(names) > 1]
    if duplicate_names:
        rendered = ", ".join("/".join(names) for names in duplicate_names)
        raise AssetValidationError(f"Duplicate source filenames detected: {rendered}")

    cards: list[CardAsset] = []
    hashes: dict[str, str] = {}
    for name in STANDARD_CARD_NAMES:
        path = source / name
        width, height = _inspect_png(path)
        file_hash = _sha256(path)
        if file_hash in hashes:
            raise AssetValidationError(
                f"Duplicate source image content: {name} matches {hashes[file_hash]}"
            )
        hashes[file_hash] = name
        cards.append(
            CardAsset(
                name=name,
                path=path,
                width=width,
                height=height,
                size_bytes=path.stat().st_size,
                sha256=file_hash,
            )
        )

    return tuple(cards)


def _fit_dimensions(width: int, height: int, target_width: int, target_height: int) -> tuple[int, int]:
    """Fit an image inside the target box without cropping its footer.

    Exact 2:3 cards become exactly 768×1152.  Other valid aspect ratios are
    fitted inside the box, preserving their original ratio and never cropping
    the top or bottom of the source image.
    """

    if width <= 0 or height <= 0:
        raise AssetValidationError(f"Invalid source dimensions {width}x{height}")
    scale = min(target_width / width, target_height / height)
    fitted_width = max(1, int(round(width * scale)))
    fitted_height = max(1, int(round(height * scale)))
    fitted_width = min(target_width, fitted_width)
    fitted_height = min(target_height, fitted_height)
    return fitted_width, fitted_height


def _encode_jpeg(path: Path, width: int, height: int, quality: int) -> bytes:
    """Resize one source card and encode it as a high-quality JPEG."""

    Image = _image_module()
    resampling = getattr(Image, "Resampling", Image).LANCZOS
    try:
        with Image.open(path) as source_image:
            source_image.load()
            target_size = _fit_dimensions(source_image.width, source_image.height, width, height)
            resized = source_image.resize(target_size, resampling)
            try:
                # JPEG has no alpha channel.  Composite transparent source
                # pixels onto white rather than dropping them unpredictably.
                if resized.mode in ("RGBA", "LA") or "transparency" in resized.info:
                    rgba = resized.convert("RGBA")
                    background = Image.new("RGBA", rgba.size, (255, 255, 255, 255))
                    background.alpha_composite(rgba)
                    jpeg_image = background.convert("RGB")
                else:
                    jpeg_image = resized.convert("RGB")
                try:
                    buffer = io.BytesIO()
                    jpeg_image.save(
                        buffer,
                        format="JPEG",
                        quality=quality,
                        optimize=True,
                        progressive=False,
                        # Keep fine card lettering and colored footer details
                        # crisp at the bundle size.
                        subsampling=0,
                    )
                    return buffer.getvalue()
                finally:
                    if jpeg_image is not resized:
                        jpeg_image.close()
            finally:
                resized.close()
    except Exception as exc:
        if isinstance(exc, AssetValidationError):
            raise
        raise AssetValidationError(f"{path.name}: failed to encode JPEG ({exc})") from exc


def _write_if_changed(path: Path, payload: bytes) -> bool:
    """Atomically write bytes and return whether the file changed."""

    if path.is_file():
        try:
            if path.read_bytes() == payload:
                return False
        except OSError:
            # A failed read should not make a possibly stale output look valid.
            pass

    path.parent.mkdir(parents=True, exist_ok=True)
    temporary_path: Path | None = None
    try:
        with tempfile.NamedTemporaryFile(
            mode="wb", prefix=f".{path.stem}.", suffix=".tmp", dir=path.parent, delete=False
        ) as temporary:
            temporary_path = Path(temporary.name)
            temporary.write(payload)
            temporary.flush()
            os.fsync(temporary.fileno())
        os.replace(temporary_path, path)
    finally:
        if temporary_path is not None and temporary_path.exists():
            temporary_path.unlink()
    return True


def optimize_cards(
    source_dir: Path | str,
    output_dir: Path | str,
    *,
    width: int = TARGET_WIDTH,
    height: int = TARGET_HEIGHT,
    quality: int = JPEG_QUALITY,
) -> PipelineReport:
    """Validate source cards and generate idempotent JPEG copies."""

    if width <= 0 or height <= 0:
        raise AssetValidationError(f"Target dimensions must be positive, got {width}x{height}")
    if not 1 <= quality <= 100:
        raise AssetValidationError(f"JPEG quality must be between 1 and 100, got {quality}")

    source = Path(source_dir)
    output = Path(output_dir)
    _ensure_safe_output_path(source, output)
    cards = validate_source(source)
    outputs: list[OutputAsset] = []
    written_count = 0
    unchanged_count = 0

    for card in cards:
        encoded = _encode_jpeg(card.path, width, height, quality)
        output_path = output / f"{Path(card.name).stem}{OUTPUT_EXTENSION}"
        changed = _write_if_changed(output_path, encoded)
        if changed:
            written_count += 1
        else:
            unchanged_count += 1
        Image = _image_module()
        with Image.open(io.BytesIO(encoded)) as output_image:
            output_width, output_height = output_image.size
        outputs.append(
            OutputAsset(
                source_name=card.name,
                path=output_path,
                width=output_width,
                height=output_height,
                size_bytes=len(encoded),
                changed=changed,
            )
        )

    return PipelineReport(
        source_cards=cards,
        output_cards=tuple(outputs),
        input_total_bytes=sum(card.size_bytes for card in cards),
        output_total_bytes=sum(output.size_bytes for output in outputs),
        written_count=written_count,
        unchanged_count=unchanged_count,
        jpeg_quality=quality,
    )


def print_report(report: PipelineReport, *, source_dir: Path, output_dir: Path) -> None:
    """Print a human-readable audit with per-card dimensions and totals."""

    print(f"Validated source: {len(report.source_cards)} cards ({source_dir})")
    print(
        f"Input total: {_format_bytes(report.input_total_bytes)} "
        f"({report.input_total_bytes} bytes)"
    )
    print("Input dimensions:")
    for card in report.source_cards:
        print(
            f"  {card.name}: {card.width}x{card.height}, "
            f"{_format_bytes(card.size_bytes)}"
        )
    print(f"Output directory: {output_dir}")
    print(
        f"Output total: {_format_bytes(report.output_total_bytes)} "
        f"({report.output_total_bytes} bytes)"
    )
    print("Output dimensions:")
    for output in report.output_cards:
        state = "written" if output.changed else "unchanged"
        print(
            f"  {output.path.name}: {output.width}x{output.height}, "
            f"{_format_bytes(output.size_bytes)}, {state}"
        )
    print(
        f"JPEG quality: {report.jpeg_quality}; "
        f"generated={report.written_count}, unchanged={report.unchanged_count}"
    )


def _default_paths() -> tuple[Path, Path]:
    repository_root = Path(__file__).resolve().parents[1]
    return repository_root / "source-assets" / "cards", repository_root / "assets" / "cards"


def build_parser() -> argparse.ArgumentParser:
    source_default, output_default = _default_paths()
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source", type=Path, default=source_default, help="source card directory")
    parser.add_argument("--output", type=Path, default=output_default, help="optimized JPEG directory")
    parser.add_argument("--width", type=int, default=TARGET_WIDTH, help="maximum output width")
    parser.add_argument("--height", type=int, default=TARGET_HEIGHT, help="maximum output height")
    parser.add_argument("--quality", type=int, default=JPEG_QUALITY, help="JPEG quality (default: 88)")
    parser.add_argument(
        "--validate-only",
        action="store_true",
        help="audit the source inventory and dimensions without writing outputs",
    )
    return parser


def main(argv: Sequence[str] | None = None) -> int:
    parser = build_parser()
    args = parser.parse_args(argv)
    try:
        if args.validate_only:
            cards = validate_source(args.source)
            report = PipelineReport(
                source_cards=cards,
                output_cards=tuple(),
                input_total_bytes=sum(card.size_bytes for card in cards),
                output_total_bytes=0,
                written_count=0,
                unchanged_count=0,
                jpeg_quality=args.quality,
            )
        else:
            report = optimize_cards(
                args.source,
                args.output,
                width=args.width,
                height=args.height,
                quality=args.quality,
            )
        print_report(report, source_dir=Path(args.source), output_dir=Path(args.output))
    except AssetValidationError as exc:
        print(f"Asset validation failed: {exc}", file=sys.stderr)
        return 2
    return 0


if __name__ == "__main__":  # pragma: no cover - exercised through CLI tests
    raise SystemExit(main())
