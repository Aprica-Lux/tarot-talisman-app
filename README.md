# 타로 부적 앱 — GitHub/Codex 시작 저장소

소원을 타로 카드와 함께 디지털 부적으로 만들고, 배경화면용 이미지로 저장하는 모바일 앱의 MVP 기획·개발 시작 자료입니다.

## 현재 상태

이 저장소는 아직 실행 가능한 앱 코드가 아니라, **Codex가 구현을 시작할 수 있도록 준비한 기획 저장소**입니다.

현재 포함된 항목:

- 전체 Codex 개발 요청서
- 루트 프로젝트 지침 `AGENTS.md`
- MVP 기획·오라·결과 화면의 최적화 미리보기 이미지
- 대표 메이저 카드 4장의 최적화 미리보기 이미지
- 전체 22장 자산 준비 상태와 누락 목록

> 현재 GitHub에 들어 있는 이미지는 화면 구조와 미술 방향 확인을 위한 저해상도 미리보기입니다. 최종 앱의 카드 선택 화면과 1080×2400 배경화면 출력에는 고해상도 원본을 추가해야 합니다. 자세한 내용은 `docs/ASSET_STATUS.md`를 확인하세요.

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
│     ├─ 타로_부적_앱_mvp_기획안_preview.jpg
│     ├─ 테마별_오라_타로_가이드_preview.jpg
│     └─ 타로부적_preview.jpg
└─ source-assets/
   └─ cards/
      ├─ major_01_magician_preview.jpg
      ├─ major_06_lovers_preview.jpg
      ├─ major_17_star_preview.jpg
      └─ major_19_sun_preview.jpg
```

## 권장 GitHub 설정

- 저장소: `Aprica-Lux/tarot-talisman-app`
- 공개 범위: `Private`
- 기본 브랜치: `main`

## Codex에서 시작할 요청문

```text
이 저장소의 AGENTS.md,
docs/CODEX_BRIEF_TAROT_TALISMAN_MVP_v0.1.md,
docs/ASSET_STATUS.md를 처음부터 끝까지 읽어줘.

docs/design의 참고 이미지와 source-assets/cards의 카드 미리보기도 함께 확인해줘.

이 저장소는 기획 자료만 있고 앱 코드는 아직 없는 신규 프로젝트다.
명세에 따라 React Native + Expo + TypeScript 앱을 실제로 생성해줘.

중요:
- 계획만 작성하고 멈추지 말 것
- 실제 구현, 실행, 타입 검사, 테스트와 시각 검수까지 진행할 것
- 현재 이미지는 방향 확인용 저해상도 미리보기임을 인지할 것
- 미리보기를 억지로 확대해 최종 1080×2400 결과물 품질을 통과했다고 판단하지 말 것
- 고해상도 원본이 들어오기 전까지는 앱 구조와 핵심 흐름을 우선 완성할 것
- 현재 없는 18장 카드는 임의 이미지로 대체하지 말 것
- 누락 자산은 MISSING_ASSETS.md를 기준으로 관리할 것
- 카드 외 UI는 코드로 구현할 것
- 사용자 자산을 덮어쓰거나 삭제하지 말 것

먼저 저장소와 자산 상태를 확인하고 짧은 구현 순서를 보고한 뒤 바로 개발을 시작해줘.
```

## 개발 시작 가능 범위

현재 자료만으로도 다음 작업은 시작할 수 있습니다.

- Expo + TypeScript 프로젝트 구성
- 라우팅과 7개 핵심 화면
- 4개 테마와 오라 시스템
- 대표 카드 4장 기반 선택 흐름
- 소원 문구 작성과 자동 줄바꿈 로직
- 60초 심상화 타이머
- 로컬 보관함 구조
- 이미지 생성·저장 파이프라인의 기본 구현

고해상도 원본을 추가한 뒤 최종 카드 화질, 저장 이미지 품질, 전체 22장 연결을 다시 검수해야 합니다.
