# 기관 추가하고 바꾸기

내장 데이터는 금융결제원이 공개한 번호 체계만 담습니다. 서비스에서 확인한 다른 번호가 있다면 직접 더할 수 있습니다.

## 형식 쓰는 법

형식 하나는 번호의 모양과 그 자리에 올 수 있는 숫자를 적은 것입니다. 아래는 하나은행 14자리 형식입니다.

```ts
import { type AccountPattern, cmsServices } from "korean-account";

const pattern: AccountPattern = {
  template: "XXX-XXXXXX-XXXSS",
  kind: "new",
  services: cmsServices("directDebit", "directCredit", "additionalServices"),
  conditions: [{ start: 3, oneOf: ["9"] }],
  subjects: [
    { category: "ordinary", codes: ["05"] },
    { category: "savings", codes: ["07"] },
  ],
};
```

- `template`: 번호의 모양입니다. 과목 코드 자리는 `S`, 나머지 숫자는 `X`로 적고 `-`로 묶음을 나눕니다.
- `kind`: [계좌 종류](./reference/constants.md#accountkindlabels)입니다.
- `services`: 지원하는 서비스입니다. [`cmsServices`](./reference/define/cms-services.md)로 적습니다.
- `conditions`: 과목 코드 말고 값이 정해진 자리입니다. `start`는 하이픈을 빼고 0부터 셉니다.
  - `oneOf`: 이 숫자 가운데 하나여야 합니다. 맞으면 근거로 셉니다.
  - `noneOf`: 이 숫자면 후보에서 뺍니다.
- `subjects`: `S` 자리에 올 수 있는 과목 코드입니다. 이름이 따로 있으면 `label`을 적습니다.

코드는 `"60~69"`처럼 범위로도 적을 수 있습니다. 같은 모양이라도 종류나 서비스가 다르면 형식을 나눠 적습니다.

## 내장 기관에 형식 더하기

기존 기관을 펼친 뒤 `patterns`에 더합니다. 같은 ID가 두 번 나오면 뒤에 온 기관을 쓰므로 목록 끝에 넣으면 됩니다.

표에는 K뱅크 12자리 계좌의 앞자리가 없습니다. `100`으로 시작하는 계좌를 확인했다면 이렇게 더합니다.

```ts
import {
  cmsServices,
  createDetector,
  defineInstitution,
  institutions,
  kbank,
} from "korean-account";

const myKbank = defineInstitution({
  ...kbank,
  patterns: [
    ...kbank.patterns,
    {
      template: "XXX-XXX-XXXXXX",
      kind: "new",
      services: cmsServices("directDebit", "directCredit", "additionalServices"),
      conditions: [{ start: 0, oneOf: ["100"] }],
    },
  ],
});

const detector = createDetector([...institutions, myKbank]);

detector.detect("100-123-456789", { limit: 3 }).map((result) => result.institution.nameKo);
// => ["신한은행", "K뱅크", "토스뱅크"]
```

신한은행과 토스뱅크도 `100`을 쓰므로 K뱅크로 확정되지는 않습니다. 번호만으로 나눌 수 없다는 사실이 그대로 드러나는 것이 맞습니다.

## 과목 코드 더하기

표에 없는 과목 코드를 쓰는 상품이 있다면 해당 형식에만 더합니다.

```ts
import { createDetector, defineInstitution, institutions, savingsBank } from "korean-account";

const mySavingsBank = defineInstitution({
  ...savingsBank,
  patterns: savingsBank.patterns.map((pattern) => ({
    ...pattern,
    subjects: [...(pattern.subjects ?? []), { category: "ordinary", codes: ["19"] }],
  })),
});

const detector = createDetector([...institutions, mySavingsBank]);

detector.detectBest("123-45-19-123456-7")?.institution.nameKo; // => "상호저축은행"
```

## 내장 기관 빼기

배열에서 거르면 됩니다.

```ts
import { createDetector, institutions } from "korean-account";

const detector = createDetector(
  institutions.filter((institution) => institution.category !== "securities"),
);

detector.institutions.length; // => 32
```

뺀 기관은 비중을 계산할 때도 빠집니다. 화면에서만 숨기려면 `detect`의 `categories`나 `exclude`를 쓰세요.

## 순위 조정하기

똑같이 맞는 기관끼리는 `userBaseMillions`가 큰 쪽이 앞에 옵니다. 우리 서비스의 이용자 분포가 다르면 이 값을 바꿉니다.

```ts
import { createDetector, defineInstitution, institutions, post } from "korean-account";

const detector = createDetector([
  ...institutions,
  defineInstitution({ ...post, userBaseMillions: 100 }),
]);

detector.detectBest("110-123-456789")?.institution.nameKo; // => "우체국"
```

계산 방법은 [동작 원리](./how-it-works.md#3-비중을-계산합니다)에 있습니다.
