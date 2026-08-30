# 메이저 아르카나 자산 현황

## 현재 상태

메이저 아르카나 고해상도 PNG 원본 **22장 전체가 준비되었습니다.** 현재 누락된 메이저 카드 자산은 없습니다.

## 표준 파일명 체크리스트

- [x] `major_00_fool.png`
- [x] `major_01_magician.png`
- [x] `major_02_high_priestess.png`
- [x] `major_03_empress.png`
- [x] `major_04_emperor.png`
- [x] `major_05_hierophant.png`
- [x] `major_06_lovers.png`
- [x] `major_07_chariot.png`
- [x] `major_08_strength.png`
- [x] `major_09_hermit.png`
- [x] `major_10_wheel_of_fortune.png`
- [x] `major_11_justice.png`
- [x] `major_12_hanged_man.png`
- [x] `major_13_death.png`
- [x] `major_14_temperance.png`
- [x] `major_15_devil.png`
- [x] `major_16_tower.png`
- [x] `major_17_star.png`
- [x] `major_18_moon.png`
- [x] `major_19_sun.png`
- [x] `major_20_judgement.png`
- [x] `major_21_world.png`

## 자산 경로

```text
source-assets/cards/
```

## 자산 규칙

- 같은 덱과 같은 카드 비율의 원본 이미지를 사용합니다.
- `source-assets/cards`의 원본 PNG를 덮어쓰거나 삭제하지 않습니다.
- 원본 이미지를 직접 재인코딩하지 않습니다.
- 앱 번들용 최적화 사본은 별도 `assets/cards` 폴더에 생성합니다.
- 최적화 과정은 반복 실행 가능한 스크립트로 남깁니다.
- 코드에서는 동적 문자열 `require()`가 아니라 22장을 명시한 정적 asset map을 사용합니다.
- 카드 번호, 영문명, 파일명, 이미지 맵이 일치하는지 자동 검사합니다.
- 최종 저장 이미지에서 카드 테두리와 하단 영문 제목이 선명한지 확인합니다.

## 참고

이 파일명은 현재 프로젝트의 표준입니다. 특히 다음 두 파일명은 축약형이 아닌 전체 이름을 사용합니다.

```text
major_02_high_priestess.png
major_10_wheel_of_fortune.png
```

파일명 표준을 변경해야 할 경우 카드 데이터, 정적 asset map, 문서와 테스트를 함께 수정해야 합니다.
