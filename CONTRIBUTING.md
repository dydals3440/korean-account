# 기여 안내

이슈·PR·커밋은 한국어를 기본으로 하고 영어 기여도 환영합니다. 코드 식별자와 소스의 JSDoc·주석은 영어로 씁니다. 영어 요약은 [맨 아래](#english-summary)에 있습니다.

## 개발 환경

| 항목                         | 버전                                | 기준                                               |
| ---------------------------- | ----------------------------------- | -------------------------------------------------- |
| Node.js (개발·빌드·릴리스)   | 26.15.1                             | `.nvmrc`                                           |
| pnpm                         | 12.31.0                             | `package.json`의 `packageManager`                  |
| Node.js (사용자 런타임 하한) | 22.12.0                             | `engines`. CI가 22.12.0·22·24·26에서 `dist`를 실행 |
| TypeScript (개발)            | 7.x                                 | `devDependencies`                                  |
| TypeScript (사용자)          | 5.1.6 · 5.9.3 · 6.0.3에서 타입 검사 | CI `consumer-types`                                |

```bash
pnpm install
pnpm check   # typecheck + lint + test
```

## 명령

| 명령                  | 내용                                                                             |
| --------------------- | -------------------------------------------------------------------------------- |
| `pnpm test`           | Vitest 전체. `*.types.spec.ts`는 타입 검사로 실행                                |
| `pnpm test:watch`     | 개발 중 감시 모드                                                                |
| `pnpm test:coverage`  | 커버리지. `vitest.config.ts`의 임계값은 내려가지 않는 래칫                       |
| `pnpm test:bench`     | `*.bench.ts` 벤치마크                                                            |
| `pnpm typecheck`      | `tsc --noEmit`(strict, `exactOptionalPropertyTypes`, `noUncheckedIndexedAccess`) |
| `pnpm lint`           | oxlint(경고도 실패) + `oxfmt --check`(Markdown 포함)                             |
| `pnpm lint:fix`       | oxlint 자동 수정 + oxfmt                                                         |
| `pnpm build`          | tsdown 빌드 → 선언 수집 → attw(strict) → publint                                 |
| `pnpm check:dist`     | 번들 크기(`.size-limit.json`) + 런타임 실행 + 패키지 파일 목록·README 링크       |
| `pnpm check:consumer` | 실제 tarball을 소비자 프로젝트에 설치해 호환성 검사(아래)                        |

### `pnpm check:consumer`

`pnpm build` 후에 실행합니다. `pnpm pack`으로 만든 tarball을 임시 프로젝트에 설치해 확인합니다.

- **peer 조합**: peer 없음, zod 3.23.0·^3·4.0.0·^4, valibot 1.0.0·^1, yup 1.4.0·^1, arktype 2.1.0·^2. `pnpm check:consumer zod@^4`처럼 인자로 하나만 고를 수 있습니다.
- **런타임**: ESM과 CJS에서 탐지가 되는지, 어댑터가 `toDetectionPayload`의 결과를 통과시키고 잘못된 값을 거부하는지, 런타임 의존성이 없는지 봅니다.
- **타입**: 1.0.0 기준으로 쓴 소비자 코드가 Node16·NodeNext·Bundler 해석에서 컴파일되는지, 어댑터의 추론 타입이 맞는지 봅니다.
- **호환성**: 기준 버전 **1.0.0**이 npm에 있으면 함께 설치해 export, 기관 ID, `package.json`의 `exports`·`engines`·peer 설정이 남아 있는지 비교합니다. 더하는 것은 괜찮고, 없애거나 바꾸면 실패합니다.
- **환경 변수**: `CONSUMER_TYPESCRIPT=5.1.6`으로 TypeScript 버전을, `CONSUMER_RUNTIME_ONLY=true`로 런타임 검사만 실행합니다. TypeScript 5.1.6에서는 ArkType 두 조합만 검사합니다.

## 폴더 구조

```text
src/
├── account/      normalizeAccount · formatAccount
├── define/       defineInstitution · cmsServices
├── registry/     기관 데이터 (banks/ · non-banks/ · securities/, 기관당 1파일) · getInstitution
│   └── kftc/     금융결제원 표 전사본, 등록 데이터와의 대조 테스트, docs/institutions.md 생성
├── detection/    detect · detectBest · createDetector · toDetectionPayload
│   └── _internal/  형식 풀이, 숫자 비교, 비중과 신뢰도 계산
├── adapters/     contract.ts(공통 규칙·문구) + <라이브러리>/
├── types/        공개 타입
├── constants.ts  ACCOUNT_KINDS 등 허용 값
├── labels.ts     한글 이름표
└── index.ts      공개 export
```

`_internal` 안의 파일은 그 폴더에서만 씁니다. 문서의 `docs/reference/`도 같은 폴더 이름을 씁니다.

계층마다 import할 수 있는 것이 정해져 있습니다. [`oxlint.config.ts`](./oxlint.config.ts)가 검사하므로 어기면 `pnpm lint`가 실패합니다.

| 계층                                              | import할 수 있는 것                              |
| ------------------------------------------------- | ------------------------------------------------ |
| `types/`, `constants.ts`, `labels.ts`             | 서로만                                           |
| `account/`, `define/`                             | 타입                                             |
| `registry/`                                       | 타입, `define/`                                  |
| `detection/`                                      | 타입, `labels.ts`, `account/`                    |
| `detection/detect.ts`, `detection/detect-best.ts` | 위에 더해 `registry/`                            |
| `adapters/`                                       | 타입, `constants.ts`, `registry/institution-ids` |

탐지기가 기관 데이터를 import하지 않아야 `createDetector([kb])`의 번들에 다른 기관이 섞이지 않습니다.

## 코드 규칙

- **파일**: kebab-case(`unicorn/filename-case`). 파일 하나에 주요 export 하나를 두고 파일 이름을 그 export에 맞춥니다(`create-detector.ts` → `createDetector`).
- **이름**: 함수는 역할을 드러내는 동사로 시작합니다. `create*`(새 객체·함수 생성), `define*`(타입을 붙여 그대로 반환), `get*`(키로 조회, 없으면 `null`), `find*`(조건으로 검색), `is*`·`has*`(boolean), `to*`(변환). 제네릭은 `TInstitution`·`TId`처럼 `T` 접두어와 의미 있는 이름을 씁니다. 복잡한 조건과 매직 넘버는 이름을 붙인 상수로 뺍니다.
- **함수**: 순수 함수로 작성하고 숨은 부수 효과를 두지 않습니다. 입력을 바꾸지 않습니다(`no-param-reassign`). 같은 종류의 함수는 같은 모양을 반환합니다.
- **타입**: export에는 반환 타입을 명시합니다(`explicit-module-boundary-types`). 객체 모양은 `interface`, 타입 import는 `import type`을 씁니다. `any`, non-null 단언(`!`), 불필요한 `as`를 쓰지 않습니다. 공개 타입의 필드는 `readonly`입니다.
- **없음 규칙**: 값 하나를 찾지 못하면 `null`, 목록이 비면 빈 배열, 결과의 선택 필드는 키를 생략합니다. 옵션·정의의 선택 필드는 `?: T | undefined`로 선언하고 `undefined`는 기본값으로 처리합니다.
- **오류**: 잘못된 옵션은 `RangeError`, 잘못된 형식의 정의는 `TypeError`를 던집니다. 메시지는 `korean-account: <대상> <조건> (received <값>)` 형식입니다(예: `korean-account: limit must be a non-negative integer or Infinity (received -1)`). 사용자 입력 문자열은 오류가 아니라 빈 결과로 처리합니다.
- **런타임**: 런타임 의존성은 0개입니다. optional peer는 `src/adapters/<lib>/`에서만 import합니다. `node:` 모듈과 DOM API는 쓰지 않습니다(`platform: "neutral"`).
- **번들 크기**: `.size-limit.json` 예산을 지킵니다. 레지스트리에서 반복되는 값은 `service-presets.ts`처럼 공유 상수로 뺍니다.
- **주석**: 코드 안의 설명 주석은 "왜"가 필요한 곳에만 짧게 둡니다. 변경 이력은 주석이 아니라 changeset과 커밋에 남깁니다.

### 공개 JSDoc

공개 export(함수·타입·상수·어댑터)에는 영어 JSDoc을 다음 순서로 씁니다. 내부 헬퍼는 한 줄 요약이면 충분합니다.

1. 한 문장 요약
2. 동작: 경계 조건, 하지 않는 일, 언제 쓰는지
3. `@typeParam`, `@param`, `@returns`(없을 때 무엇을 반환하는지 포함), `@throws`
4. `@example`: 실제로 실행해 확인한 결과만 `// =>`로 적습니다.
5. `@see`: 관련 API

```ts
/**
 * Returns the first candidate of {@link detect}, or `null` when no format fits.
 *
 * Preselect it only when `confidence` is `"high"`; otherwise let the user choose.
 *
 * @param input - Account number as typed or pasted.
 * @param options - Same as {@link detect}, without `limit`.
 * @returns The best candidate, or `null`.
 * @example
 * detectBest("3333-12-3456789")?.institution.id; // => "kakao"
 * @see {@link detect} to list the alternatives.
 */
```

## 테스트 규칙

- 테스트는 대상 파일 옆에 `*.spec.ts`로 둡니다. 타입 테스트는 `*.types.spec.ts`, 공유 데이터는 `*.fixtures.ts`, 벤치마크는 `*.bench.ts`입니다.
- 사용자가 볼 수 있는 동작을 검사합니다. 내부 함수는 공개 함수로 검사합니다.
- 제목은 한국어로 동작을 설명하고, 본문은 `// Given` · `// When` · `// Then`으로 나눕니다. 표 형태의 사례는 `test.each`를 씁니다.
- 계좌번호는 지어냅니다. 표가 정한 숫자만 채우고 나머지는 0으로 두면 다른 기관과 우연히 겹치지 않습니다.

```ts
test("과목 코드 028 은 마지막 자리인 계좌구분으로 나눈다", () => {
  // Given
  const input = "028-0000-0000-03";

  // When
  const best = detectBest(input);

  // Then
  expect(best?.institution.id).toBe("nh-coop");
});
```

- 다섯 어댑터는 [`src/adapters/contract.fixtures.ts`](./src/adapters/contract.fixtures.ts)의 `describeAdapterContract`로 같은 표를 실행합니다. 어댑터 동작을 바꾸면 이 표를 먼저 고칩니다.
- 문서와 JSDoc의 예제는 `src/docs-examples.spec.ts`가 실제로 실행해 `// =>` 뒤의 값과 비교합니다.
- 평가 지표(`src/detection/evaluation.spec.ts`)와 커버리지 임계값은 낮추지 않습니다. 좋아지면 올립니다.

## 금융결제원 표가 바뀌면

등록 데이터는 [전사본](./src/registry/kftc)과 코드 하나까지 같아야 합니다. 전사본을 먼저 고치면 테스트가 고쳐야 할 기관을 알려 줍니다.

1. [CMS 자료실](https://www.cmsedi.or.kr/cms/board/workdata/cms)에서 새 PDF를 받아 `kftc-table.fixtures.ts`의 `KFTC_EDITION`(기준일, 주소, SHA-256)을 바꿉니다.
2. `account-formats.jsonl`과 `participants.jsonl`에서 바뀐 행을 인쇄된 그대로 고칩니다. 오타와 기호도 그대로 둡니다.
3. `pnpm vitest run src/registry`를 실행합니다. 처음 보는 문구가 있으면 오류가 나므로 `kftc-reading.fixtures.ts`에 읽는 법을 적습니다.
4. 차이가 없어질 때까지 `src/registry/<banks|non-banks|securities>/<id>.ts`를 고칩니다. 새 기관이면 분류의 `index.ts`와 `institution-ids.ts`에도 더합니다.
5. `pnpm vitest run src/registry -u`로 `docs/institutions.md`를 다시 만들고, [데이터 출처](./docs/data-source.md)의 기준일을 바꿉니다.
6. 결과가 바뀌는 번호가 있으면 `src/detection/detect.spec.ts`에 사례를 더하고 changeset에 적습니다.

표에 없는 코드는 [기관 추가하고 바꾸기](./docs/customization.md)로 직접 더하도록 안내합니다. 널리 쓰이고 공개된 근거가 있으면 `kftc-registry.spec.ts`의 `ADDITIONS`에 출처와 함께 더할 수 있습니다.

## 검증 어댑터 추가

규칙을 새로 쓰지 않고 [`src/adapters/contract.ts`](./src/adapters/contract.ts)의 정규식·메시지·가드를 재사용합니다.

1. **구현**: `src/adapters/<lib>/{schema,index}.ts`. 가장 가까운 기존 어댑터를 따르고, 모든 export에 그 라이브러리의 안정된 공개 타입을 명시합니다(선언에 내부 제네릭이 새지 않게).
2. **계약 테스트**: `schema.spec.ts`에서 `describeAdapterContract("<lib>", { schemas, createAccountSchema, createInstitutionIdSchema, createDetectionSchema, firstIssue })`를 호출합니다.
3. **배선**: `package.json`의 `exports`·`typesVersions`·optional peer, `tsdown.config.ts` 엔트리 2곳, `.size-limit.json` 예산, `ci.yml`의 `adapter-compat` 행(하한·최신), `scripts/check-consumer.mjs`의 `ALL_PEER_CASES`(하한·최신)와 `INFERENCE_CHECKS`.
4. **호환 검사**: `pnpm check:consumer <lib>@<하한>`과 `<lib>@<최신>`을 실행합니다. `package.json` 메타데이터는 추가만 했다면 통과합니다.

## 이슈·PR·커밋

- **제목**: 이슈·PR·커밋 모두 [Conventional Commits](https://www.conventionalcommits.org/ko/v1.0.0/) 형식의 `type(scope): 구체적인 변경`을 씁니다. 설명은 한국어로 씁니다(예: `fix(adapters): 전각 입력·비문자열 메시지 정리`). scope와 비호환 표시(`!`)는 [운영 가이드](./.github/MAINTAINING.md#제목과-본문)를 따릅니다. squash merge라 PR 제목이 main의 커밋 제목이 됩니다.
- **본문**: 요약 → 변경 및 영향 → 검증 → 관련 항목. 검증에는 실제로 실행한 명령과 결과만 씁니다. 완료하는 이슈는 `Closes #번호`, 일부 작업은 `Refs #번호`입니다.
- **브랜치**: `feat/…`, `fix/…`, `docs/…`, `chore/…` 등 type과 같은 접두어를 씁니다.
- **changeset**: 사용자에게 보이는 변경(API·타입·결과·메시지·패키지 구성)은 `pnpm changeset`으로 한국어 changeset을 추가합니다. 내부 리팩터·테스트·CI·문서만 바꾸면 생략합니다.

### 쌓인 PR(stacked PR)

큰 변경은 리뷰할 수 있는 단위로 나눠 [`gh stack`](https://github.com/github/gh-stack)으로 쌓습니다. 기반이 되는 변경(타입·엔진)을 아래에, 그 위에 의존하는 변경(레지스트리·어댑터·문서)을 위에 둡니다. CI는 각 PR을 자기 base 브랜치 기준으로 실행합니다.

```bash
gh stack init fix/core-evidence     # 첫 브랜치(main 기준)
git add src/core && git commit -m "fix(core): 근거 없는 후보를 low로 제한"
gh stack add fix/registry-services  # 위에 쌓을 다음 브랜치
git add src/registry && git commit -m "fix(registry): PDF 서비스 열 반영"
gh stack submit --auto              # 브랜치 push와 PR 생성(draft)
gh stack view                       # 스택 상태 확인

# 아래 브랜치를 고친 뒤 위 브랜치를 다시 쌓기
gh stack down && git commit -am "…" && gh stack rebase --upstack && gh stack push
# 아래 PR이 머지된 뒤 동기화
gh stack sync --prune
```

PR마다 제목·changeset 규칙은 같습니다. 스택이 필요 없는 작은 변경은 PR 하나로 충분합니다.

## 문서

- 함수마다 `docs/reference/<폴더>/<함수>.md` 한 쪽을 둡니다. 한 줄 설명, 시그니처, 사용법, 파라미터, 반환 값, 에러 순서로 씁니다.
- `README.md`와 `README.en.md`는 npm에도 실리므로 저장소 파일을 절대 GitHub URL로 연결합니다(`pnpm check:package`가 검사). 그 밖의 문서는 상대 링크를 씁니다.
- 실행할 수 있는 예제는 `ts` 코드 블록으로 쓰고, 결과는 `// => 값`으로 적습니다.
- `docs/institutions.md`는 직접 고치지 않습니다.

## 릴리스

메인테이너가 진행합니다. 절차는 [저장소 운영 가이드](./.github/MAINTAINING.md#버전태그릴리스)에 있습니다.

## 행동 강령

[Contributor Covenant 2.1](./CODE_OF_CONDUCT.md)을 따릅니다.

## English summary

- **Toolchain**: Node.js 26.15.1 (`.nvmrc`) and pnpm 12.31.0 (`packageManager`) for development; the published library supports Node.js 22.12+. Run `pnpm install`, then `pnpm check`.
- **Checks**: `pnpm build && pnpm check:dist` for the package; `pnpm check:consumer` installs the packed tarball with every peer at its floor and latest version and, once 1.0.0 is on npm, checks that nothing it exported has been removed.
- **Layers**: `types`, `constants` and `labels` at the bottom; `account` and `define` know only types; `registry` adds `define`; `detection` never imports the registry except in `detect.ts` and `detect-best.ts`; adapters import only types, constants and `registry/institution-ids`. Enforced by oxlint.
- **Code**: kebab-case files with one main export; `create*/define*/get*/is*/to*` verbs; `T*` generics; pure functions with explicit return types; `null` for "not found", empty arrays for empty lists, omitted optional result fields. Errors read `korean-account: <subject> <condition> (received <value>)`. Public exports carry English JSDoc.
- **Tests**: colocated `*.spec.ts` with Korean titles and `// Given` / `// When` / `// Then`. Every `// =>` in the docs and JSDoc is executed.
- **Registry changes**: update the transcription in `src/registry/kftc` first; the tests then name the institutions to fix. Use made-up account numbers only.
- **PRs**: Conventional Commits titles with Korean descriptions, and a changeset for user-visible changes.
