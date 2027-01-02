# institutions

내장 기관 전체입니다. 은행, 은행 외 금융기관, 증권사 순서입니다.

```typescript
const institutions: readonly Institution[];
const banks: readonly Institution[];
const nonBanks: readonly Institution[];
const securities: readonly Institution[];
```

## 사용법

은행을 고르는 목록을 만들 때 씁니다. 기관마다 이름이 붙은 상수(`kb`, `shinhan`, `nhCoop` 등)도 따로 있습니다. 전체 ID와 코드는 [지원 기관](../../institutions.md)에 있습니다.

```ts
import { banks, institutions, kb } from "korean-account";

const options = banks.map(({ code, nameKo }) => ({ value: code, label: nameKo }));
options[0]; // => { value: "002", label: "KDB산업은행" }

institutions.length; // => 56
kb.aliases; // => ["국민", "국민은행", "KB", "KB국민"]
```

조건에 맞는 기관은 배열 메서드로 거릅니다.

```ts
import { institutions } from "korean-account";

const query = "대구";
institutions
  .filter(({ nameKo, aliases }) => [nameKo, ...aliases].some((name) => name.includes(query)))
  .map((institution) => institution.nameKo); // => ["iM뱅크"]
```

`institutions`, `banks`, `nonBanks`, `securities`를 import하면 그 안의 기관이 모두 번들에 들어갑니다. 일부만 쓸 때는 기관 상수를 import하세요.
