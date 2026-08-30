"""Focused tests for the source-card validation and optimization pipeline."""

from __future__ import annotations

import hashlib
import importlib.util
import sys
import tempfile
import unittest
from pathlib import Path


REPOSITORY_ROOT = Path(__file__).resolve().parents[1]
MODULE_PATH = REPOSITORY_ROOT / "scripts" / "optimize_card_assets.py"
MODULE_SPEC = importlib.util.spec_from_file_location("optimize_card_assets", MODULE_PATH)
if MODULE_SPEC is None or MODULE_SPEC.loader is None:  # pragma: no cover - test harness failure
    raise RuntimeError(f"Cannot load asset pipeline module from {MODULE_PATH}")
ASSET_PIPELINE = importlib.util.module_from_spec(MODULE_SPEC)
sys.modules[MODULE_SPEC.name] = ASSET_PIPELINE
MODULE_SPEC.loader.exec_module(ASSET_PIPELINE)


try:
    from PIL import Image
except ImportError:  # pragma: no cover - depends on test environment
    Image = None  # type: ignore[assignment]


@unittest.skipIf(Image is None, "Pillow is required for image pipeline tests")
class AssetPipelineTests(unittest.TestCase):
    def _create_inventory(self, directory: Path) -> None:
        for index, filename in enumerate(ASSET_PIPELINE.STANDARD_CARD_NAMES):
            # Use unique pixels so the duplicate-content guard is exercised
            # independently from the filename guard.
            image = Image.new("RGB", (16, 24), (index * 9 % 256, 32, 128))
            image.save(directory / filename, format="PNG")

    def test_repository_has_exact_standard_inventory_and_dimensions(self) -> None:
        cards = ASSET_PIPELINE.validate_source(REPOSITORY_ROOT / "source-assets" / "cards")
        self.assertEqual(ASSET_PIPELINE.STANDARD_CARD_NAMES, tuple(card.name for card in cards))
        self.assertEqual({(card.width, card.height) for card in cards}, {(1024, 1536)})

    def test_extra_preview_is_rejected(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            source = Path(temporary) / "cards"
            source.mkdir()
            self._create_inventory(source)
            (source / "major_00_fool_preview.jpg").write_bytes(b"preview")
            with self.assertRaisesRegex(ASSET_PIPELINE.AssetValidationError, "unexpected"):
                ASSET_PIPELINE.validate_source(source)

    def test_missing_card_is_rejected(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            source = Path(temporary) / "cards"
            source.mkdir()
            self._create_inventory(source)
            (source / "major_20_judgement.png").unlink()
            with self.assertRaisesRegex(ASSET_PIPELINE.AssetValidationError, "missing"):
                ASSET_PIPELINE.validate_source(source)

    def test_duplicate_content_is_rejected(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            source = Path(temporary) / "cards"
            source.mkdir()
            self._create_inventory(source)
            (source / "major_01_magician.png").write_bytes(
                (source / "major_00_fool.png").read_bytes()
            )
            with self.assertRaisesRegex(ASSET_PIPELINE.AssetValidationError, "Duplicate source image"):
                ASSET_PIPELINE.validate_source(source)

    def test_optimization_is_idempotent_and_preserves_source(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            source = Path(temporary) / "cards"
            output = Path(temporary) / "optimized"
            source.mkdir()
            self._create_inventory(source)
            before = {
                path.name: hashlib.sha256(path.read_bytes()).hexdigest()
                for path in source.iterdir()
            }

            first = ASSET_PIPELINE.optimize_cards(source, output)
            self.assertEqual(22, first.written_count)
            self.assertEqual(0, first.unchanged_count)
            self.assertEqual({(768, 1152)}, {(item.width, item.height) for item in first.output_cards})
            self.assertEqual(22, len(list(output.glob("*.jpg"))))

            output_bytes = {path.name: path.read_bytes() for path in output.glob("*.jpg")}
            second = ASSET_PIPELINE.optimize_cards(source, output)
            self.assertEqual(0, second.written_count)
            self.assertEqual(22, second.unchanged_count)
            self.assertEqual(output_bytes, {path.name: path.read_bytes() for path in output.glob("*.jpg")})
            self.assertEqual(
                before,
                {
                    path.name: hashlib.sha256(path.read_bytes()).hexdigest()
                    for path in source.iterdir()
                },
            )


if __name__ == "__main__":  # pragma: no cover
    unittest.main()
