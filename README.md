# 타로 부적 앱 — GitHub/Codex 시작 저장소

소원을 타로 카드와 함께 디지털 부적으로 만들고, 배경화면용 이미지로 저장하는 모바일 앱의 MVP 기획·개발 저장소입니다.

## 현재 상태

이 저장소는 현재 **기획 문서, 디자인 원본, 메이저 아르카나 원본 22장까지 준비된 상태**입니다. 실행 가능한 앱 코드는 아직 구현 전이며, Codex가 바로 개발을 시작할 수 있도록 기준 자료와 원본 자산을 정리해 두었습니다.

현재 포함된 항목:

- 전체 Codex 개발 요청서
- 루트 프로젝트 지침 `AGENTS.md`
- MVP 기획·테마별 오라·결과 화면 디자인 원본 3개
- 메이저 아르카나 고해상도 PNG 원본 22장
- 자산 상태 및 최적화 규칙 문서

## 폴더 구조

```text
.
├─ AGENTS.md
├─ README.md
├─ MISSING_ASSETS.md
├─ .gitignore
├─ .gitattributes
├─ docs/
│  ├─ CODEX_BRIEF_TAROT_TALISMAN_MVP_v0.1.md
│  ├─ ASSET_STATUS.md
│  └─ design/
│     ├─ 타로_부적_앱_mvp_기획안.png
│     ├─ 테마별_오라_타로_가이드.png
│     └─ 타로부적.jpg
└─ source-assets/
   └─ cards/
      ├─ major_00_fool.png
      ├─ major_01_magician.png
      ├─ major_02_high_priestess.png
      ├─ ...
      └─ major_21_world.png
```

## 자산 원칙

- `source-assets/cards`의 22개 PNG는 사용자 원본이며 수정·재인코딩·덮어쓰기를 금지합니다.
- 앱 번들용 최적화 사본은 개발 과정에서 별도 `assets/cards` 폴더에 생성합니다.
- 카드 이미지는 정적 asset map으로 연결합니다.
- 미리보기용 `_preview.jpg` 파일은 제거했으며, 개발과 품질 검수에는 원본을 기준으로 사용합니다.
- 자세한 내용은 `docs/ASSET_STATUS.md`를 확인합니다.

## Codex에서 시작할 요청문

```text
이 저장소의 다음 문서를 처음부터 끝까지 읽어줘.

- AGENTS.md
- docs/CODEX_BRIEF_TAROT_TALISMAN_MVP_v0.1.md
- docs/ASSET_STATUS.md
- MISSING_ASSETS.md

그리고 다음 원본 자산을 확인해줘.

- docs/design의 디자인 참고 이미지 3개
- source-assets/cards의 메이저 아르카나 PNG 원본 22장

이 저장소는 신규 React Native + Expo + TypeScript 앱 프로젝트다.
명세에 따라 실제 앱을 생성하고, 계획만 작성하지 말고 구현·실행·타입 검사·테스트·시각 검수·수정까지 진행해줘.

중요:
- 사용자 원본 카드와 디자인 이미지를 수정하거나 삭제하지 말 것
- 앱 런타임용 최적화 사본은 별도 폴더에 생성할 것
- 전체 22장을 정적 asset map으로 연결할 것
- 카드 외 UI는 코드 네이티브로 구현할 것
- 미리보기와 저장 이미지에 동일한 TalismanCanvas를 사용할 것
- 저장 결과는 최소 1080×2400을 목표로 검증할 것
- 구현 과정에서 발견한 문제는 보고만 하지 말고 수정 후 재검증할 것

먼저 저장소와 자산 상태를 확인하고 짧은 구현 순서를 보고한 뒤 바로 개발을 시작해줘.
```

## 개발 시작 가능 범위

현재 자료로 다음 MVP 전체 범위를 구현할 수 있습니다.

- Expo + TypeScript 프로젝트 구성
- Expo Router와 7개 핵심 화면
- 4개 테마와 오라 시스템
- 메이저 아르카나 22장 선택
- 소원 문구 작성과 자동 줄바꿈
- 60초 심상화 타이머
- 결과 이미지 생성과 사진 저장
- 로컬 부적 보관함
- Active / Achieved 상태 관리
- Android 실행 및 전체 흐름 검증
