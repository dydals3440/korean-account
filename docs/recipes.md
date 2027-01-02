# 활용 예제

- [은행 미리 선택하기](#은행-미리-선택하기)
- [입력하는 동안 추천하기](#입력하는-동안-추천하기)
- [입력하면서 하이픈 넣기](#입력하면서-하이픈-넣기)
- [폼 라이브러리와 함께 쓰기](#폼-라이브러리와-함께-쓰기)
- [자동이체를 받기 전에 확인하기](#자동이체를-받기-전에-확인하기)
- [예금주 조회 API 부르기](#예금주-조회-api-부르기)
- [서버에서 다시 확인하기](#서버에서-다시-확인하기)

## 은행 미리 선택하기

`confidence`가 `"high"`일 때만 미리 선택합니다. 나머지는 후보로 보여 주고 사용자가 고르게 합니다.

```ts
import { detect } from "korean-account";

function suggestBanks(input: string) {
  const results = detect(input);
  const [best] = results;

  return {
    selected: best?.confidence === "high" ? best.institution.id : null,
    options: results
      .filter((result) => result.confidence !== "low")
      .map((result) => result.institution.nameKo),
  };
}

suggestBanks("3333-12-3456789"); // => { selected: "kakao", options: ["카카오뱅크"] }
suggestBanks("110-123-456789"); // => { selected: null, options: ["신한은행", "우체국"] }
suggestBanks("9002-1234-5678-1"); // => { selected: null, options: ["새마을금고중앙회", "우리은행"] }
```

추천에 없는 은행도 고를 수 있게 전체 목록을 항상 열어 두세요. 표에 없는 상품의 계좌도 있습니다.

## 입력하는 동안 추천하기

`partial: true`이면 아직 다 입력하지 않은 번호로도 후보를 찾습니다.

```tsx
import { detect, normalizeAccount } from "korean-account";
import { useState } from "react";

const MIN_DIGITS = 3;

export function AccountInput({ onSelect }: { onSelect: (institutionId: string) => void }) {
  const [input, setInput] = useState("");
  const canSuggest = normalizeAccount(input).length >= MIN_DIGITS;
  const suggestions = canSuggest ? detect(input, { partial: true, limit: 3 }) : [];

  return (
    <>
      <input
        value={input}
        onChange={(event) => setInput(event.target.value)}
        inputMode="numeric"
        placeholder="계좌번호"
      />
      <ul>
        {suggestions.map(({ institution }) => (
          <li key={institution.id}>
            <button type="button" onClick={() => onSelect(institution.id)}>
              {institution.nameKo}
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
```

`detect` 한 번은 개발용 맥에서 약 7마이크로초가 걸립니다. 디바운스나 메모이제이션 없이 써도 됩니다.

## 입력하면서 하이픈 넣기

은행을 이미 골랐다면 그 은행의 표기를 씁니다. 은행을 모르면 가장 앞선 후보의 표기를 씁니다.

```ts
import { detectBest, type InstitutionId, normalizeAccount } from "korean-account";

function formatTyped(input: string, institutionId?: InstitutionId) {
  const include = institutionId && [institutionId];
  return detectBest(input, { include, partial: true })?.formatted ?? normalizeAccount(input);
}

formatTyped("333312"); // => "3333-12"
formatTyped("110123456", "shinhan"); // => "110-123-456"
```

은행을 모를 때는 후보가 바뀌면서 하이픈 위치도 바뀝니다. 입력란을 직접 고치기보다 아래에 미리 보여 주세요.

## 폼 라이브러리와 함께 쓰기

React Hook Form에서는 Zod 스키마를 리졸버에 넘깁니다. `onSubmit`은 입력한 그대로 받으므로 저장할 때 [`normalizeAccount`](./reference/account/normalize-account.md)를 적용하세요.

```tsx
import { zodResolver } from "@hookform/resolvers/zod";
import { detectBest } from "korean-account";
import { accountSchema } from "korean-account/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";

const formSchema = z.object({ account: accountSchema });

type AccountFormProps = { onSubmit: (value: z.infer<typeof formSchema>) => void };

export function AccountForm({ onSubmit }: AccountFormProps) {
  const { formState, handleSubmit, register, watch } = useForm({
    resolver: zodResolver(formSchema),
  });
  const best = detectBest(watch("account") ?? "");

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <input {...register("account")} inputMode="numeric" placeholder="계좌번호" />
      {best?.confidence === "high" && <p>{best.institution.nameKo}</p>}
      <p role="alert">{formState.errors.account?.message}</p>
      <button type="submit">다음</button>
    </form>
  );
}
```

TanStack Form처럼 Standard Schema를 받는 라이브러리에는 의존성이 없는 스키마를 그대로 넘깁니다.

```tsx
import { accountSchema } from "korean-account/standard-schema";

<form.Field name="account" validators={{ onChange: accountSchema }}>
  {(field) => <AccountInput field={field} />}
</form.Field>;
```

은행을 찾지 못했다고 제출을 막지는 마세요. 형식 오류만 막고, 은행은 사용자가 고르게 합니다.

## 자동이체를 받기 전에 확인하기

적금이나 가상계좌처럼 출금이체가 안 되는 계좌를 미리 걸러 냅니다. 사용자가 고른 은행의 형식으로 확인합니다.

```ts
import { accountKindLabels, detectBest, type InstitutionId } from "korean-account";

function checkDirectDebit(account: string, institutionId: InstitutionId) {
  const result = detectBest(account, { include: [institutionId] });
  if (result === null || result.matchedDigits === 0) {
    return "번호만으로는 알 수 없습니다.";
  }
  if (result.services.directDebit) {
    return "출금이체를 등록할 수 있는 형식입니다.";
  }
  return `${result.subject?.label ?? accountKindLabels[result.kind]} 계좌는 출금이체를 할 수 없습니다.`;
}

checkDirectDebit("302-0123-4567-11", "nh"); // => "출금이체를 등록할 수 있는 형식입니다."
checkDirectDebit("304-0123-4567-11", "nh"); // => "적금 계좌는 출금이체를 할 수 없습니다."
checkDirectDebit("1712-3456-7890", "toss"); // => "가상계좌 계좌는 출금이체를 할 수 없습니다."
checkDirectDebit("512-345-678901", "kbank"); // => "번호만으로는 알 수 없습니다."
```

`services`는 금융결제원 표의 정적인 정보입니다. 계좌 상태와 출금 동의는 CMS 등록 결과로 확인하세요.

## 예금주 조회 API 부르기

사용자가 은행을 확정한 뒤에 한 번만 부릅니다. 대부분의 API가 받는 은행 코드는 기관의 `code`입니다.

```ts
import { getInstitution, normalizeAccount } from "korean-account";

function toLookupRequest(institutionId: string, account: string) {
  const institution = getInstitution(institutionId);
  return institution && { bankCode: institution.code, accountNumber: normalizeAccount(account) };
}

toLookupRequest("hana", "123-910123-45605");
// => { bankCode: "081", accountNumber: "12391012345605" }
```

API마다 지역농축협이나 증권사의 코드가 다를 수 있으니 문서를 확인하세요.

## 서버에서 다시 확인하기

클라이언트가 보낸 탐지 결과는 믿지 말고 서버에서 다시 찾습니다.

```ts
import { detect, normalizeAccount } from "korean-account";
import { accountSchema, institutionIdSchema } from "korean-account/zod";
import { z } from "zod";

const requestSchema = z.object({ account: accountSchema, institutionId: institutionIdSchema });

function handleAccount(body: unknown) {
  const request = requestSchema.safeParse(body);
  if (!request.success) {
    return { status: 400, message: request.error.issues[0]?.message };
  }

  const { account, institutionId } = request.data;
  const fits = detect(account, { include: [institutionId] }).length > 0;
  return { status: 200, digits: normalizeAccount(account), needsReview: !fits };
}

handleAccount({ account: "12345", institutionId: "kb" });
// => { status: 400, message: "계좌번호 자릿수가 부족합니다." }
handleAccount({ account: "110-123-456789", institutionId: "shinhan" });
// => { status: 200, digits: "110123456789", needsReview: false }
```

사용자가 고른 은행의 형식과 맞지 않아도 거절하지 말고 확인 대상으로만 표시하세요. 표에 없는 형식일 수 있습니다.
