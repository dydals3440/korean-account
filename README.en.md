# korean-account

[![npm](https://img.shields.io/npm/v/korean-account)](https://www.npmjs.com/package/korean-account)
[![CI](https://github.com/dydals3440/korean-account/actions/workflows/ci.yml/badge.svg)](https://github.com/dydals3440/korean-account/actions/workflows/ci.yml)
[![license](https://img.shields.io/npm/l/korean-account)](https://github.com/dydals3440/korean-account/blob/main/LICENSE)

English | [한국어](https://github.com/dydals3440/korean-account/blob/main/README.md)

A TypeScript library that finds which Korean bank or brokerage issued an account number.

- **Public rules, complete**: every account format that KFTC (금융결제원) publishes, covering 24 banks, 7 other deposit-takers and 24 securities firms.
- **Tells look-alikes apart**: NongHyup Bank from the regional NongHyup cooperatives, Suhyup Bank from Suhyup Central.
- **Offline**: no network calls and no runtime dependencies.
- **Pay for what you use**: 7.4 kB for every institution, 2.6 kB for three banks (compressed).
- **Typed**: institution ids and codes are literal types, and results narrow to the institutions you choose.

## Install

```sh
npm install korean-account
```

Works in Node.js 22.12 or later and modern browsers, as ESM or CommonJS.

## Usage

### Find the bank

```ts
import { detectBest } from "korean-account";

const best = detectBest("3333-12-3456789");

best?.institution.nameEn; // => "KakaoBank"
best?.institution.code; // => "090"
best?.confidence; // => "high"
```

Some banks share a numbering scheme. Show the candidates and let the user choose.

```ts
import { detect } from "korean-account";

const results = detect("110-123-456789", { limit: 3 });

results.map((result) => result.institution.nameEn);
// => ["Shinhan Bank", "Korea Post", "Credit Union Central"]
results[0]?.confidence; // => "medium"
```

### Suggest while the user types

```ts
import { detect } from "korean-account";

detect("3333", { partial: true })[0]?.institution.nameEn; // => "KakaoBank"
```

1. While the user types, list candidates with `partial: true`.
2. Once the number is complete, detect again without it and preselect a bank only when `confidence` is `"high"`.
3. Look up the account holder with the bank the user confirmed.

> [!IMPORTANT]
> Results are inferred from the numbering scheme. They prove neither that the account exists nor who owns it.

### Bundle only the banks you support

```ts
import { createDetector, kb, shinhan, toss } from "korean-account";

const detector = createDetector([kb, shinhan, toss]);

detector.detectBest("110-123-456789")?.institution.id; // => "shinhan"
```

### Validate forms and payloads

Schemas for Zod, Valibot, Yup, ArkType and Standard Schema live under their own import paths.

```ts
import { createAccountSchema } from "korean-account/zod";

const accountSchema = createAccountSchema({ messages: { minDigits: "Too few digits." } });

accountSchema.safeParse("110").error?.issues[0]?.message; // => "Too few digits."
```

## Documentation

Every export carries English JSDoc, so your editor shows usage and examples. The [full documentation](https://github.com/dydals3440/korean-account/blob/main/docs/README.md) is in Korean.

## License

[MIT](https://github.com/dydals3440/korean-account/blob/main/LICENSE)
