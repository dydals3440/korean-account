# 상수와 이름표

계좌 종류와 과목 분류를 화면에 보여 주거나, 허용하는 값을 확인할 때 씁니다.

## `accountKindLabels`

계좌 종류(`AccountKind`)의 한글 이름입니다.

```ts
import { accountKindLabels } from "korean-account";

accountKindLabels.virtual; // => "가상계좌"
accountKindLabels["incoming-only"]; // => "입금전용"
```

| 값              | 이름         | 뜻                                                    |
| --------------- | ------------ | ----------------------------------------------------- |
| `new`           | 신계좌       | 지금 쓰는 형식                                        |
| `old`           | 구계좌       | 예전 형식                                             |
| `virtual`       | 가상계좌     | 가상계좌 전용 형식이나 과목                           |
| `lifetime`      | 평생계좌     | 휴대폰 번호처럼 고객이 정한 번호를 쓰는 계좌          |
| `incoming-only` | 입금전용     | 적금, 신탁, ISA처럼 출금이체를 할 수 없는 계좌        |
| `merged-legacy` | 합병 전 계좌 | 합병 전 은행의 형식. 지금은 드물어 비중을 낮게 계산함 |

## `subjectCategoryLabels`

과목 분류(`SubjectCategory`)의 한글 이름입니다. 탐지 결과의 `subject.label`에는 상품 이름까지 반영되어 있으므로, 분류 자체를 보여 줄 때만 씁니다.

```ts
import { subjectCategoryLabels } from "korean-account";

subjectCategoryLabels.ordinary; // => "보통예금"
```

## 값 목록

런타임에서 허용하는 값을 확인하거나 순회할 때 씁니다. 타입은 모두 이 배열에서 만듭니다.

| 상수                     | 타입                  |
| ------------------------ | --------------------- |
| `ACCOUNT_KINDS`          | `AccountKind`         |
| `SUBJECT_CATEGORIES`     | `SubjectCategory`     |
| `INSTITUTION_CATEGORIES` | `InstitutionCategory` |
| `CONFIDENCE_LEVELS`      | `Confidence`          |

```ts
import { CONFIDENCE_LEVELS } from "korean-account";

CONFIDENCE_LEVELS; // => ["high", "medium", "low"]
```
