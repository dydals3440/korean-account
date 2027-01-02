# normalizeAccount

계좌번호에서 숫자만 남깁니다.

```typescript
function normalizeAccount(input: string): string;
```

## 사용법

### `normalizeAccount(input)`

저장하거나 API로 보내기 전에 씁니다. 전각 숫자는 일반 숫자로 바꾸고 앞자리 0은 지킵니다. 자리수는 검사하지 않습니다.

```ts
import { normalizeAccount } from "korean-account";

normalizeAccount("110-123-456789"); // => "110123456789"
normalizeAccount("신한 １１０ 123"); // => "110123"
normalizeAccount("계좌번호"); // => ""
```

[`detect`](../detection/detect.md)와 [`formatAccount`](./format-account.md)는 이 함수를 먼저 적용하므로 따로 부르지 않아도 됩니다.

#### 파라미터

- `input` (`string`): 입력하거나 붙여 넣은 계좌번호입니다.

#### 반환 값

(`string`): 숫자만 이어 붙인 문자열입니다. 숫자가 없으면 빈 문자열입니다.
