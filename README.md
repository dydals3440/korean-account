# korean-account

[![npm](https://img.shields.io/npm/v/korean-account)](https://www.npmjs.com/package/korean-account)
[![CI](https://github.com/dydals3440/korean-account/actions/workflows/ci.yml/badge.svg)](https://github.com/dydals3440/korean-account/actions/workflows/ci.yml)
[![license](https://img.shields.io/npm/l/korean-account)](https://github.com/dydals3440/korean-account/blob/main/LICENSE)

[English](https://github.com/dydals3440/korean-account/blob/main/README.en.md) | 한국어

계좌번호만 보고 어느 은행·증권사 계좌인지 찾아 주는 TypeScript 라이브러리입니다.

- **공개된 규칙 그대로**: 금융결제원이 공개한 계좌번호 체계를 모두 옮겼습니다. 은행 24곳, 은행 외 금융기관 7곳, 증권사 24곳을 지원합니다.
- **헷갈리는 기관도 구분**: 농협은행과 지역농축협, 수협은행과 수협중앙회를 번호 규칙으로 나눕니다.
- **오프라인**: 네트워크 호출과 런타임 의존성이 없습니다.
- **필요한 만큼만**: 전체 기관은 7.4 kB, 은행 세 곳만 고르면 2.6 kB입니다(압축 기준).
- **타입 안전**: 기관 ID와 코드가 리터럴 타입이고, 고른 기관에 맞춰 결과 타입이 좁혀집니다.

<p align="center">
  <img src="https://raw.githubusercontent.com/dydals3440/korean-account/main/docs/assets/showcase.gif" alt="계좌번호를 입력하면 은행 후보가 바뀌는 화면" width="400" />
</p>

## 설치

```sh
npm install korean-account
```

Node.js 22.12 이상과 최신 브라우저에서 쓸 수 있습니다. ESM과 CommonJS를 모두 제공합니다.

## 사용법

### 은행 찾기

```ts
import { detectBest } from "korean-account";

const best = detectBest("3333-12-3456789");

best?.institution.nameKo; // => "카카오뱅크"
best?.institution.code; // => "090"
best?.confidence; // => "high"
```

여러 은행이 같은 번호 체계를 쓰기도 합니다. 그럴 때는 후보를 보여 주고 사용자가 고르게 하세요.

```ts
import { detect } from "korean-account";

const results = detect("110-123-456789", { limit: 3 });

results.map((result) => result.institution.nameKo); // => ["신한은행", "우체국", "신협중앙회"]
results[0]?.confidence; // => "medium"
```

### 입력하는 동안 추천하기

```ts
import { detect } from "korean-account";

detect("3333", { partial: true })[0]?.institution.nameKo; // => "카카오뱅크"
```

화면에는 이 순서로 붙이는 것을 권합니다.

1. 입력하는 동안 `partial: true`로 후보를 보여 줍니다.
2. 입력이 끝나면 `partial` 없이 다시 찾고, `confidence`가 `"high"`일 때만 은행을 미리 선택합니다.
3. 사용자가 확정한 은행으로 예금주 조회 API를 부릅니다.

> [!IMPORTANT]
> 결과는 번호 체계로 추정한 값입니다. 계좌가 실제로 있는지, 예금주가 누구인지는 알 수 없습니다.

### 농협은행과 지역농축협 구분하기

13자리 계좌는 마지막 자리인 계좌구분이 1·2면 농협은행, 3·4·5면 지역농축협입니다.

| 계좌번호           | 결과             |
| ------------------ | ---------------- |
| `301-0123-4567-11` | NH농협은행 (011) |
| `302-0123-4567-12` | NH농협은행 (011) |
| `351-0123-4567-13` | 지역농축협 (012) |
| `356-0123-4567-15` | 지역농축협 (012) |

### 지원하는 은행만 번들에 넣기

```ts
import { createDetector, kb, shinhan, toss } from "korean-account";

const detector = createDetector([kb, shinhan, toss]);

detector.detectBest("110-123-456789")?.institution.id; // => "shinhan"
```

### 폼과 서버에서 검증하기

쓰고 있는 검증 라이브러리에 맞는 경로에서 가져옵니다. Zod, Valibot, Yup, ArkType, Standard Schema를 지원합니다.

```ts
import { accountSchema } from "korean-account/zod";

accountSchema.safeParse("110-123").success; // => true
accountSchema.safeParse("110").error?.issues[0]?.message; // => "계좌번호 자릿수가 부족합니다."
```

## 문서

| 문서                                                                                                 | 내용                                    |
| ---------------------------------------------------------------------------------------------------- | --------------------------------------- |
| [레퍼런스](https://github.com/dydals3440/korean-account/blob/main/docs/README.md#레퍼런스)           | 함수별 사용법, 파라미터, 반환 값        |
| [활용 예제](https://github.com/dydals3440/korean-account/blob/main/docs/recipes.md)                  | 은행 선택 화면, 폼, 자동이체 확인, 서버 |
| [검증 어댑터](https://github.com/dydals3440/korean-account/blob/main/docs/validation.md)             | 스키마와 오류 문구 바꾸기               |
| [기관 추가하고 바꾸기](https://github.com/dydals3440/korean-account/blob/main/docs/customization.md) | 형식 쓰는 법, 내장 기관 고치기          |
| [동작 원리](https://github.com/dydals3440/korean-account/blob/main/docs/how-it-works.md)             | 순위와 신뢰도를 정하는 방법, 정확도     |
| [지원 기관](https://github.com/dydals3440/korean-account/blob/main/docs/institutions.md)             | 기관 56곳의 코드와 번호 체계            |
| [데이터 출처](https://github.com/dydals3440/korean-account/blob/main/docs/data-source.md)            | 원문을 옮긴 방법과 원문과 다른 점       |
| [1.0으로 옮기기](https://github.com/dydals3440/korean-account/blob/main/docs/migration.md)           | 0.6에서 바뀐 점                         |

## 기여하기

기관이 잘못 나오면 [이슈](https://github.com/dydals3440/korean-account/issues)로 알려 주세요. 기대한 결과와 함께 **지어낸 번호**를 적어 주세요. 실제 계좌번호는 올리지 마세요. 개발 방법은 [기여 안내](https://github.com/dydals3440/korean-account/blob/main/CONTRIBUTING.md)에 있습니다.

## 라이선스

[MIT](https://github.com/dydals3440/korean-account/blob/main/LICENSE)
