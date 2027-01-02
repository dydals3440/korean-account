# detect

계좌번호를 발급했을 만한 기관을 가능성이 큰 순서로 찾습니다.

```typescript
function detect(input: string, options?: DetectOptions): readonly DetectionResult[];
```

## 사용법

### `detect(input, options)`

번호와 자리수가 같은 형식을 쓰는 기관은 모두 후보입니다. 금융결제원 표가 정한 숫자와 많이 일치할수록, 이용자가 많은 기관일수록 앞에 옵니다. 계산 방법은 [동작 원리](../../how-it-works.md)에 있습니다.

```ts
import { detect } from "korean-account";

detect("110-123-456789", { limit: 3 }).map((result) => result.institution.nameKo);
// => ["신한은행", "우체국", "신협중앙회"]

// 하이픈, 공백, 전각 숫자는 그대로 넣어도 됩니다.
detect("３３３３ 12 3456789")[0]?.institution.nameKo; // => "카카오뱅크"

// 은행만, 가상계좌는 빼고 찾습니다.
detect("110-123-456789", { categories: ["bank"], kinds: ["new", "old"], limit: 1 }).length; // => 1
```

사용자가 입력하는 동안에는 `partial`을 켭니다. 아직 다 입력하지 않은 번호로도 후보를 찾습니다.

```ts
import { detect } from "korean-account";

detect("3333"); // => []
detect("3333", { partial: true })[0]?.institution.nameKo; // => "카카오뱅크"
```

입력이 끝나면 `partial` 없이 다시 찾으세요. 그래야 자리수까지 확인합니다.

#### 파라미터

- `input` (`string`): 입력하거나 붙여 넣은 계좌번호입니다. 숫자가 아닌 글자는 무시합니다.
- `options` (`DetectOptions`, 선택)
  - `categories` (`InstitutionCategory[]`): 이 분류의 기관만 남깁니다. `"bank"`, `"non-bank"`, `"securities"`가 있습니다.
  - `kinds` (`AccountKind[]`): 이 계좌 종류만 남깁니다.
  - `include` (`string[]`): 이 기관 ID만 남깁니다.
  - `exclude` (`string[]`): 이 기관 ID를 뺍니다. `include`보다 우선합니다.
  - `limit` (`number`): 결과 수입니다. 기본값은 `5`이고, 모두 받으려면 `Infinity`를 넣습니다.
  - `partial` (`boolean`): 더 긴 형식도 찾습니다. 기본값은 `false`입니다.

`categories`, `kinds`, `include`, `exclude`로 숨긴 기관도 `share`를 계산할 때는 셉니다. 은행만 보여 주더라도 우체국 계좌일 가능성은 그대로이기 때문입니다.

#### 반환 값

(`readonly DetectionResult[]`): 기관마다 하나씩, `share`가 큰 순서입니다. 맞는 형식이 없으면 빈 배열입니다.

| 필드            | 타입                          | 설명                                                                   |
| --------------- | ----------------------------- | ---------------------------------------------------------------------- |
| `institution`   | [`Institution`](../types.md)  | 기관의 ID, 이름, 코드, 분류                                            |
| `kind`          | `AccountKind`                 | 계좌 종류. 한글 이름은 [`accountKindLabels`](../constants.md)에 있음   |
| `subject`       | `Subject`                     | 과목 코드와 이름. 과목이 없거나 표에 없는 코드면 이 필드가 없음        |
| `services`      | `CmsServices`                 | 가상계좌 발급, 출금이체, 입금이체, 부가서비스가 되는 형식인지          |
| `formatted`     | `string`                      | 기관의 표기대로 하이픈을 넣은 번호                                     |
| `matchedDigits` | `number`                      | 금융결제원 표가 정한 숫자와 일치한 자리 수                             |
| `share`         | `number`                      | 후보 전체에서 이 기관이 차지하는 비중. 0부터 1까지                     |
| `confidence`    | `"high"`, `"medium"`, `"low"` | 신뢰도. `"high"`는 한 번호에 많아야 하나이므로 미리 선택해도 되는 후보 |

#### 에러

`limit`이 0 이상의 정수나 `Infinity`가 아니면 `RangeError`를 던집니다.
