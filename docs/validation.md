# 검증 어댑터

계좌번호 입력과 탐지 결과를 확인하는 스키마입니다. 다섯 라이브러리에서 이름과 규칙, 오류 문구가 같습니다.

| import 경로                      | 필요한 라이브러리 |
| -------------------------------- | ----------------- |
| `korean-account/zod`             | Zod 3.23 이상, 4  |
| `korean-account/valibot`         | Valibot 1         |
| `korean-account/yup`             | Yup 1.4 이상      |
| `korean-account/arktype`         | ArkType 2.1 이상  |
| `korean-account/standard-schema` | 없음              |

어댑터를 import해도 기관 데이터는 번들에 들어가지 않습니다.

## 계좌번호 확인하기

`accountSchema`는 숫자, 공백, 하이픈으로 된 6~20자리 번호를 받습니다. 전각 문자도 받습니다. 통과한 값은 바꾸지 않으므로 저장할 때는 [`normalizeAccount`](./reference/account/normalize-account.md)를 적용하세요.

```ts
import { accountSchema } from "korean-account/zod";

accountSchema.parse("110-123-456789"); // => "110-123-456789"
accountSchema.safeParse("12345").error?.issues[0]?.message; // => "계좌번호 자릿수가 부족합니다."
```

형식만 봅니다. 계좌가 있는지나 어느 은행인지는 확인하지 않습니다.

오류 문구는 `createAccountSchema`로 바꿉니다. 적지 않은 문구는 기본값을 씁니다.

```ts
import { createAccountSchema } from "korean-account/zod";

const accountSchema = createAccountSchema({
  messages: { required: "계좌번호를 알려 주세요.", minDigits: "조금 더 입력해 주세요." },
});

accountSchema.safeParse("12345").error?.issues[0]?.message; // => "조금 더 입력해 주세요."
```

| 키          | 언제                           | 기본 문구                          |
| ----------- | ------------------------------ | ---------------------------------- |
| `required`  | 비어 있거나 문자열이 아님      | 계좌번호를 입력해주세요.           |
| `tooLong`   | 구분자를 포함해 40자를 넘음    | 너무 긴 입력입니다.                |
| `charset`   | 숫자, 공백, 하이픈이 아닌 글자 | 숫자, 공백, 하이픈만 입력해주세요. |
| `minDigits` | 숫자가 6개 미만                | 계좌번호 자릿수가 부족합니다.      |
| `maxDigits` | 숫자가 20개 초과               | 계좌번호 자릿수가 너무 깁니다.     |

## 탐지 결과 확인하기

클라이언트가 [`toDetectionPayload`](./reference/detection/to-detection-payload.md)로 보낸 값을 서버에서 확인할 때 `detectionSchema`를 씁니다. 모양과 허용하는 값만 보고, 모르는 키는 지웁니다.

```ts
import { detectBest, toDetectionPayload } from "korean-account";
import { detectionSchema } from "korean-account/zod";

const best = detectBest("3333-12-3456789");
const body = JSON.stringify(best && toDetectionPayload(best));

detectionSchema.parse(JSON.parse(body)).institutionId; // => "kakao"
```

> [!WARNING]
> 이 스키마는 탐지를 다시 하지 않습니다. 서버가 기관을 믿고 처리해야 한다면 계좌번호를 받아 서버에서 `detect`를 직접 부르세요.

## 일부 기관만 허용하기

[`createDetector`](./reference/detection/create-detector.md)에 넘긴 기관의 ID로 스키마를 만듭니다.

```ts
import { createDetector, kakao, kb, toss } from "korean-account";
import { createDetectionSchema, createInstitutionIdSchema } from "korean-account/zod";

const detector = createDetector([kb, kakao, toss]);
const ids = detector.institutions.map((institution) => institution.id);

const bankIdSchema = createInstitutionIdSchema(ids);
const detectionSchema = createDetectionSchema(ids);

bankIdSchema.safeParse("kakao").success; // => true
bankIdSchema.safeParse("shinhan").error?.issues[0]?.message; // => "지원하지 않는 금융기관입니다."
```

## 라이브러리별로 부르는 법

```ts
import { accountSchema as arktypeSchema } from "korean-account/arktype";
import { accountSchema as standardSchema } from "korean-account/standard-schema";
import { accountSchema as valibotSchema } from "korean-account/valibot";
import { accountSchema as yupSchema } from "korean-account/yup";
import { safeParse } from "valibot";

safeParse(valibotSchema, "110-123-456789").success; // => true
yupSchema.isValidSync("110-123-456789"); // => true
arktypeSchema("110-123-456789"); // => "110-123-456789"
await standardSchema["~standard"].validate("110-123-456789"); // => { value: "110-123-456789" }
```

## 스키마 목록

| 이름                                                             | 받는 값            |
| ---------------------------------------------------------------- | ------------------ |
| `accountSchema`, `createAccountSchema(options)`                  | 계좌번호 문자열    |
| `institutionIdSchema`, `createInstitutionIdSchema(ids, options)` | 기관 ID            |
| `detectionSchema`, `createDetectionSchema(ids, options)`         | `DetectionPayload` |
| `accountKindSchema`                                              | 계좌 종류          |
| `subjectCategorySchema`                                          | 과목 분류          |
