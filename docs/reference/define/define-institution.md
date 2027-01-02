# defineInstitution

기관을 정의합니다. 객체를 그대로 돌려주고, ID와 코드의 타입만 리터럴로 좁힙니다.

```typescript
function defineInstitution<TId, TCode, TCategory>(
  institution: Institution<TId, TCode, TCategory>,
): Institution<TId, TCode, TCategory>;
```

## 사용법

### `defineInstitution(institution)`

내장 기관에 없는 기관을 만들거나 내장 기관의 일부를 바꿀 때 씁니다. 만든 기관은 [`createDetector`](../detection/create-detector.md)에 넘깁니다.

```ts
import { cmsServices, createDetector, defineInstitution } from "korean-account";

const myBank = defineInstitution({
  id: "my-bank",
  code: "999",
  nameKo: "내 은행",
  category: "bank",
  aliases: [],
  patterns: [
    {
      template: "SSS-XXX-XXXXXX",
      kind: "new",
      services: cmsServices("directDebit", "directCredit"),
      subjects: [{ category: "ordinary", codes: ["990~999"] }],
    },
  ],
});

const detector = createDetector([myBank]);
detector.detectBest("999-123-456789")?.subject?.label; // => "보통예금"
```

형식을 쓰는 방법은 [기관 추가하고 바꾸기](../../customization.md)에 있습니다.

#### 파라미터

- `institution` (`Institution`)
  - `id` (`string`): 겹치지 않는 ID입니다.
  - `code` (`string`): 기관 코드입니다.
  - `aliasCodes` (`string[]`, 선택): 합병된 기관의 코드 등 함께 쓰는 코드입니다.
  - `nameKo` (`string`), `nameEn` (`string`, 선택): 이름입니다.
  - `category` (`InstitutionCategory`): `"bank"`, `"non-bank"`, `"securities"`, `"clearing"` 가운데 하나입니다.
  - `aliases` (`string[]`): 검색에 쓸 다른 이름입니다.
  - `userBaseMillions` (`number`, 선택): 추정 이용자 수(백만 명)입니다. 비중을 계산할 때 쓰고, 생략하면 `1`입니다.
  - `patterns` (`AccountPattern[]`): 계좌번호 형식입니다.

#### 반환 값

(`Institution`): 넘긴 객체입니다.

형식이 올바른지는 `createDetector`가 검사합니다.
