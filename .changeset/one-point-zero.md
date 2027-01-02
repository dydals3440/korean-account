---
"korean-account": major
---

1.0.0입니다. 옮기는 방법은 [마이그레이션 안내](https://github.com/dydals3440/korean-account/blob/main/docs/migration.md)에 있습니다.

**하나은행 14자리 계좌를 하나은행으로 찾습니다.** 지금까지는 주력인 14자리 계좌를 "하나증권 CMA"로 잘못 분류했습니다. 이 기관(`hana-securities-cma`)을 없애고 `hana.code`를 원문의 대표코드인 `"081"`로 바꿨습니다.

**금융결제원 2026.12.07 표와 등록 데이터가 과목 코드 하나까지 같습니다.** 표를 서로 보지 않고 두 번 옮겨 맞춰 본 전사본을 저장소에 두고, 테스트가 양방향으로 비교합니다. 그 과정에서 다음을 바로잡았습니다.

- 수협중앙회의 11·14자리 형식을 더하고, 국민은행·K뱅크·우체국·새마을금고·교보증권의 정해진 숫자를 반영했습니다.
- 입금만 가능한 적금·신탁·ISA를 입금전용으로 분류하고 출금이체 불가로 표시합니다.
- 쓰지 않게 된 과목 코드를 뺐습니다(하나증권 10자리, 신한투자증권 11자리, 메리츠증권 10자리, 미래에셋증권 12자리).
- 농협중앙회(012)의 표시 이름을 "지역농축협"으로 바꿨습니다.

**순위와 신뢰도를 다시 만들었습니다.** 점수와 가중치 대신 `추정 이용자 수 × 10^(일치한 자리 수)`로 비중을 구합니다. 결과에 `share`(0~1)와 `matchedDigits`가 담기고, `confidence`가 `"high"`인 후보는 한 번호에 많아야 하나입니다. `ambiguous`와 `score`는 없어졌습니다. 등록된 형식에서 무작위로 만든 번호로 쟀을 때 확신한 번호 가운데 맞은 비율이 72%에서 90%로 올랐습니다.

**API를 줄이고 정리했습니다.**

- 함수는 9개입니다: `detect`, `detectBest`, `createDetector`, `toDetectionPayload`, `getInstitution`, `defineInstitution`, `cmsServices`, `normalizeAccount`, `formatAccount`.
- `createDetector`는 기관 배열만 받습니다. `extend`·`remove`·`scoring`·`globalRules`·`checkDigitVerifiers`는 없어졌습니다.
- 기관의 형식을 함수 없이 데이터로만 적습니다. 과목 자리는 템플릿에 `S`로 표시하고, 코드는 `"60~69"`처럼 범위로 적을 수 있습니다.
- 결과의 `capabilities`를 `services`와 `kind`로 펼쳤고, `toDetectionPayload`와 모든 어댑터의 `detectionSchema`도 같은 모양입니다.
- `searchInstitutions`, `pickPattern`, `patternTemplate`, `defineSubject`, `defineBranchRule`, `extractSubject`, `extractIdentifier`, `prevalence`와 0.6에서 deprecated였던 함수를 뺐습니다.

`detect`는 세 배쯤 빨라졌고 전체 기관의 번들 크기도 줄었습니다.
