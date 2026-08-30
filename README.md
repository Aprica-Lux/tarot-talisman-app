# 타로 부적 앱 — GitHub/Codex 시작 저장소

소원을 타로 카드와 함께 디지털 부적으로 만들고, 배경화면용 이미지로 저장하는 모바일 앱의 MVP 기획·개발 시작 자료입니다.

## 이 저장소의 현재 상태

이 저장소는 **실행 가능한 앱 코드가 아니라 Codex가 개발을 시작할 수 있도록 준비한 기획 저장소**입니다.

포함 내용:

- Codex 개발 요청서
- 루트 프로젝트 지침 `AGENTS.md`
- MVP 기획 이미지
- 테마별 오라 가이드 이미지
- 배경화면 결과 예시
- 대표 메이저 카드 4장
- 누락 카드 목록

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
│  └─ design/
│     ├─ 타로_부적_앱_mvp_기획안.png
│     ├─ 테마별_오라_타로_가이드.png
│     └─ 타로부적.jpg
└─ source-assets/
   └─ cards/
      ├─ major_01_magician.png
      ├─ major_06_lovers.png
      ├─ major_17_star.png
      └─ major_19_sun.png
```

## 권장 GitHub 설정

- 저장소 이름: `tarot-talisman-app`
- 공개 범위: `Private`
- 기본 브랜치: `main`

## Codex에서 시작할 때 사용할 요청문

```text
이 저장소의 AGENTS.md와
`docs/CODEX_BRIEF_TAROT_TALISMAN_MVP_v0.1.md`를 처음부터 끝까지 읽고,
`docs/design`의 참고 이미지와 `source-assets/cards`의 원본 카드 자산을 확인해줘.

이번 저장소는 기획 자료만 있고 앱 코드는 아직 없는 신규 프로젝트다.
명세에 따라 React Native + Expo + TypeScript 앱을 실제로 생성하고,
계획만 작성하지 말고 구현, 실행, 테스트, 시각 검수, 수정까지 진행해줘.

중요:
- 원본 카드 이미지를 덮어쓰거나 삭제하지 말 것
- 현재 없는 18장 카드는 임의 이미지로 대체하지 말 것
- 확보된 4장으로 MVP 구조와 핵심 흐름을 우선 완성할 것
- 누락 카드 상태는 MISSING_ASSETS.md를 기준으로 관리할 것
- 카드 외 UI는 코드로 구현할 것
- 첫 작업에서는 프로젝트 스캐폴딩과 핵심 흐름 구현을 우선할 것

먼저 저장소 상태를 확인하고 짧은 구현 순서를 보고한 뒤 바로 개발을 시작해줘.
```

## 남은 준비물

메이저 아르카나 전체 22장을 출시 범위에 포함하려면 `MISSING_ASSETS.md`의 18개 이미지가 추가로 필요합니다.
