# 1.0으로 옮기기

0.6에서 1.0으로 올릴 때 바꿀 것을 정리했습니다. 0.5 이하에서 올린다면 [0.6.0의 안내](https://github.com/dydals3440/korean-account/blob/v0.6.0/docs/migration.md)를 먼저 보세요.

타입 오류를 따라가면 대부분 고칠 수 있습니다. 타입으로 드러나지 않는 변화는 [결과가 달라지는 번호](#결과가-달라지는-번호)를 확인하세요.

## 가장 흔한 수정

### 미리 선택하는 조건

`ambiguous`가 없어졌습니다. 1.0의 `"high"`는 한 번호에 많아야 하나이므로 `confidence`만 보면 됩니다.

```diff
- if (best?.confidence === "high" && !best.ambiguous) {
+ if (best?.confidence === "high") {
    select(best.institution.id);
  }
```

### 기관을 더하거나 바꾸기

`extend`와 `remove` 대신 배열을 그대로 씁니다. 같은 ID가 두 번 나오면 뒤에 온 기관을 씁니다.

```diff
- const detector = createDetector(institutions).extend({ institutions: [myBank] }).remove("kiwoom");
+ const detector = createDetector([
+   ...institutions.filter((institution) => institution.id !== "kiwoom"),
+   myBank,
+ ]);
```

### 형식 적기

과목 코드의 위치를 템플릿에 `S`로 표시하고, 정해진 숫자는 `conditions`에 적습니다. 함수로 적던 규칙은 모두 데이터가 됐습니다.

```diff
  {
-   template: patternTemplate("XXX-XX-XXXXXX"),
+   template: "XXX-SS-XXXXXX",
    kind: "new",
-   identifierPosition: { start: 0, length: 3 },
-   identifiers: ["100"],
-   additionalRules: [(digits) => digits[5] !== "9"],
-   subjectPosition: { start: 3, length: 2 },
-   subjects: [
-     defineSubject({ code: "01", category: "ordinary" }),
-     defineSubject({ code: "02", category: "ordinary" }),
-   ],
+   services: cmsServices("directDebit", "directCredit"),
+   conditions: [
+     { start: 0, oneOf: ["100"] },
+     { start: 5, noneOf: ["9"] },
+   ],
+   subjects: [{ category: "ordinary", codes: ["01~02"] }],
  }
```

- `services`는 필수입니다. 과목마다 종류나 서비스가 다르면 형식을 나눠 적습니다.
- `identifiers`는 맞으면 점수를 더하는 값이었지만, `oneOf`는 **맞지 않으면 후보에서 뺍니다**. 앞자리가 다른 번호도 받으려면 조건 없는 형식을 하나 더 적으세요.

자세한 방법은 [기관 추가하고 바꾸기](./customization.md)에 있습니다.

## 없어진 것과 대신 쓸 것

### 탐지 결과

| 0.6                                | 1.0                                                  |
| ---------------------------------- | ---------------------------------------------------- |
| `ambiguous`                        | `confidence !== "high"`                              |
| `score`                            | `share`(0~1의 비중), `matchedDigits`(일치한 자리 수) |
| `capabilities.services`            | `services`                                           |
| `capabilities.allowsWithdrawal`    | `services.directDebit`                               |
| `capabilities.virtual`             | `kind === "virtual"`                                 |
| `capabilities.validatedCheckDigit` | 없음. 검증번호 확인은 탐지와 별개로 직접 부르세요    |
| `subject.allowsWithdrawal`         | `services.directDebit`                               |
| `subject.virtual`                  | `kind === "virtual"`                                 |
| `matchedPattern`                   | `kind`, `services`, `formatted`로 나뉘어 있음        |

`toDetectionPayload`의 결과와 `detectionSchema`도 같은 모양으로 바뀌었습니다. 클라이언트와 서버를 함께 올리세요.

### 함수

| 0.6                                                                   | 1.0                                                       |
| --------------------------------------------------------------------- | --------------------------------------------------------- |
| `searchInstitutions({ categories: ["bank"] })`                        | `banks` 또는 `institutions.filter(...)`                   |
| `pickPattern("kb", { kind: "new" })`                                  | `kb.patterns.find((pattern) => pattern.kind === "new")`   |
| `patternTemplate("XXX-XXX")`                                          | `"XXX-XXX"`                                               |
| `defineSubject({ code, category })`                                   | `{ category, codes: [code] }`                             |
| `defineBranchRule(...)`                                               | 기관마다 `conditions`를 적음                              |
| `extractSubject(digits, pattern)`                                     | 탐지 결과의 `subject`                                     |
| `extractIdentifier(digits, pattern)`                                  | `digits.slice(start, end)`                                |
| `prevalence(institution)`                                             | 탐지 결과의 `share`                                       |
| `createDetector(list, { scoring, globalRules, checkDigitVerifiers })` | 없음. 순위는 기관의 `userBaseMillions`로 조정             |
| `detect(input, { minScore })`                                         | `results.filter((result) => result.confidence !== "low")` |
| 0.6에서 deprecated였던 함수 10개                                      | 없음                                                      |

### 기관과 타입

| 0.6                                                                | 1.0                                                        |
| ------------------------------------------------------------------ | ---------------------------------------------------------- |
| `institution.commonCode ?? institution.code`                       | `institution.code`                                         |
| `institution.priority`                                             | `institution.userBaseMillions`                             |
| `institution.successorOf`, `notes`, 패턴의 `note`, `effectiveFrom` | 없음. 원문 비고는 [지원 기관](./institutions.md)에 있음    |
| `InstitutionIdByCategory<"bank">`                                  | `(typeof banks)[number]["id"]`                             |
| `ResolvedSubject`                                                  | `Subject`                                                  |
| `Subject`(과목 정의)                                               | `SubjectGroup`. 1.0의 `Subject`는 결과에 담기는 과목입니다 |
| `DetectionCapabilities`                                            | `CmsServices`                                              |

## 결과가 달라지는 번호

### 하나은행 14자리

0.6은 하나은행의 주력인 14자리 계좌를 별도 기관인 "하나증권 CMA"로 잘못 분류했습니다. 1.0에서는 하나은행으로 나옵니다.

- 기관 `hana-securities-cma`를 없앴습니다. 저장해 둔 ID가 있다면 `hana`로 바꾸세요.
- `hana.code`가 `"005"`에서 `"081"`로 바뀌었습니다. 원문의 대표코드이자 은행 이체에 쓰는 코드입니다. `getInstitution("005")`도 하나은행을 찾습니다.

```ts
import { detectBest, getInstitution } from "korean-account";

detectBest("123-910123-45605")?.institution.id; // => "hana"
getInstitution("081").id; // => "hana"
getInstitution("005")?.id; // => "hana"
```

### 원문에 맞춰 고친 것

| 기관                              | 바뀐 점                                                                                                           |
| --------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| 국민은행, K뱅크                   | 첫 숫자가 원문과 다른 10·11자리 번호는 후보에서 빠집니다                                                          |
| 국민은행 14자리                   | 합병 전 계좌가 아니라 신계좌(`new`)로 나옵니다                                                                    |
| 수협중앙회                        | 11자리와 14자리 형식이 생겨 수협은행 없이도 찾습니다                                                              |
| 농협, 신협, 산업, 하나, iM뱅크    | 입금만 가능한 과목이 입금전용(`incoming-only`)으로 나오고 `services.directDebit`이 `false`입니다                  |
| 광주, 신한, 키움의 ISA 등         | 출금이체를 할 수 없는 과목도 입금전용으로 나옵니다. 부국·엘에스·케이프·미래에셋·메리츠증권의 일부 과목도 같습니다 |
| K뱅크 13자리                      | 휴대폰번호 연결 계좌이므로 3·4번째 자리가 `01`일 때만 나오고, 종류는 평생계좌(`lifetime`)입니다                   |
| BOA은행 14자리                    | 종류가 가상계좌(`virtual`)로 바뀝니다                                                                             |
| 한국씨티은행                      | 가상계좌 발급은 `91`, `92` 과목에만 표시됩니다                                                                    |
| 하나·신한투자·메리츠·미래에셋증권 | 쓰지 않게 된 과목 코드를 뺐습니다(하나 10자리, 신한투자 11자리, 메리츠 10자리, 미래에셋 12자리)                   |
| 증권사                            | 과목 분류가 보통·저축예금이 아니라 원문대로 기타(`other`)로 나옵니다                                              |
| 농협중앙회(`nh-coop`)             | 이름이 "지역농축협"으로 바뀌었습니다. 원래 이름은 `aliases`에 있습니다                                            |

### 계좌 종류(`kind`)

`kinds` 옵션이나 `kind` 값으로 나누는 화면이 있다면 확인하세요. 위 표에 적은 것 말고 이런 변화가 있습니다.

| 형식                                                   | 0.6             | 1.0             |
| ------------------------------------------------------ | --------------- | --------------- |
| SC제일은행 11자리, 산림조합 12자리                     | `old`           | `new`           |
| 하나은행 11·12자리(옛 외환은행)                        | `old`, `new`    | `merged-legacy` |
| 우리은행 14자리 연계계좌, 새마을금고 `037`, 신협 `910` | `new`           | `virtual`       |
| K뱅크 14자리 여신가상계좌                              | `incoming-only` | `virtual`       |
| 하나증권 10자리                                        | `merged-legacy` | `new`           |
| 미래에셋증권 11자리                                    | `merged-legacy` | `old`           |

### `formatted`의 하이픈 위치

하나은행 14자리는 `123-91012345-6-05`에서 `123-910123-45605`로 바뀝니다. 아래 기관은 원문의 상자 묶음에 맞춰 바뀌었습니다. 나머지는 그대로지만, 같은 자리수의 형식이 여럿인 기관은 고르는 형식이 달라져 묶음이 바뀌기도 합니다.

- SC제일은행 11자리, 부산은행 13자리, 광주은행 13자리, 제주은행, 전북은행, 경남은행 12자리, 신한은행 13자리 가상계좌(과목 `82`)
- 우리은행 14자리 연계계좌, 국민은행 11자리 평생계좌, 새마을금고 13자리 신계좌, 산림조합 12자리, 우체국 14자리
- 유안타증권 12자리, KB증권 9·11자리, 미래에셋증권 10자리, 아이엠증권 10자리, 키움증권 8자리, 한화투자증권 11·14자리

### 순위와 신뢰도

- 점수 대신 `추정 이용자 수 × 10^(일치한 자리 수)`로 순위를 정합니다. 이유는 [동작 원리](./how-it-works.md)에 있습니다.
- 여러 기관이 맞는 번호는 이제 `"high"`가 아니라 `"medium"`입니다.
- 길이가 한 자리 다른 형식은 후보가 아닙니다. 입력 중이라면 `partial: true`를 쓰세요.
- 자리수만 맞는 후보도 목록 뒤쪽에 나옵니다. 필요 없으면 `confidence`가 `"low"`인 결과를 거르세요.
