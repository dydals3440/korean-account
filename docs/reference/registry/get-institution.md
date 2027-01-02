# getInstitution

기관 ID나 기관 코드로 내장 기관을 찾습니다.

```typescript
function getInstitution(idOrCode: string): Institution | null;
```

## 사용법

### `getInstitution(idOrCode)`

서버에서 받은 은행 코드를 이름으로 바꿀 때 씁니다. 합병된 은행의 코드로도 찾을 수 있습니다.

```ts
import { getInstitution } from "korean-account";

getInstitution("088").nameKo; // => "신한은행"
getInstitution("shinhan").code; // => "088"
getInstitution("021")?.nameKo; // => "신한은행"
getInstitution("000"); // => null
```

ID나 대표코드를 리터럴로 넘기면 그 기관의 타입을 돌려주므로 `null`을 확인하지 않아도 됩니다.

#### 파라미터

- `idOrCode` (`string`): `"shinhan"` 같은 기관 ID나 `"088"` 같은 세 자리 코드입니다. 대소문자를 구분합니다.

#### 반환 값

(`Institution | null`): 찾은 기관입니다. 모르는 값이면 `null`입니다.
