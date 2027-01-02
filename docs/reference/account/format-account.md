# formatAccount

계좌번호를 템플릿 모양대로 하이픈으로 묶습니다.

```typescript
function formatAccount(input: string, template: string): string;
```

## 사용법

### `formatAccount(input, template)`

하이픈은 다음 숫자를 입력해야 붙습니다. 입력 중인 번호도 `110-`처럼 끝나지 않습니다.

```ts
import { formatAccount } from "korean-account";

formatAccount("110123456789", "XXX-XXX-XXXXXX"); // => "110-123-456789"
formatAccount("110", "XXX-XXX-XXXXXX"); // => "110"
formatAccount("1101", "XXX-XXX-XXXXXX"); // => "110-1"
```

기관을 모르는 번호라면 [`detectBest`](../detection/detect-best.md)의 `formatted`를 쓰세요. 기관의 표기대로 이미 묶여 있습니다.

#### 파라미터

- `input` (`string`): 계좌번호입니다. 숫자가 아닌 글자는 먼저 지웁니다.
- `template` (`string`): `X` 하나가 숫자 한 자리이고 `-`가 묶음을 나눕니다. 기관 형식의 `template`도 그대로 넣을 수 있습니다.

#### 반환 값

(`string`): 묶은 번호입니다. 템플릿보다 긴 숫자는 뒤에 그대로 붙입니다.
