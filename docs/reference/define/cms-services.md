# cmsServices

형식이 지원하는 CMS 서비스를 적습니다. 금융결제원 표의 서비스 네 칸에 해당합니다.

```typescript
function cmsServices(...available: readonly CmsService[]): CmsServices;
```

## 사용법

### `cmsServices(...available)`

표에서 ○인 서비스만 나열합니다. 나머지는 모두 `false`가 됩니다.

```ts
import { cmsServices } from "korean-account";

cmsServices("directDebit", "directCredit");
// => {
//   virtualAccount: false,
//   directDebit: true,
//   directCredit: true,
//   additionalServices: false,
// }
```

#### 파라미터

- `available` (`CmsService[]`): 지원하는 서비스입니다. 순서는 상관없습니다.
  - `"virtualAccount"`: 가상계좌 발급
  - `"directDebit"`: 출금이체
  - `"directCredit"`: 입금이체
  - `"additionalServices"`: 잔액 조회 같은 부가서비스

#### 반환 값

(`CmsServices`): 네 서비스의 지원 여부를 담은 객체입니다.
