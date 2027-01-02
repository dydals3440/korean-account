# Changelog

## 1.0.0

### Major Changes

- 05ac850: 1.0.0입니다. 옮기는 방법은 [마이그레이션 안내](https://github.com/dydals3440/korean-account/blob/main/docs/migration.md)에 있습니다.

  **하나은행 14자리 계좌를 하나은행으로 찾습니다.** 지금까지는 주력인 14자리 계좌를 "하나증권 CMA"로 잘못 분류했습니다. 이 기관(`hana-securities-cma`)을 없애고 `hana.code`를 원문의 대표코드인 `"081"`로 바꿨습니다.

  **금융결제원 2026.12.07 표와 등록 데이터가 과목 코드 하나까지 같습니다.** 표를 서로 보지 않고 두 번 옮겨 맞춰 본 전사본을 저장소에 두고, 테스트가 양방향으로 비교합니다. 그 과정에서 다음을 바로잡았습니다.

  - 수협중앙회의 11·14자리 형식을 더하고, 국민은행·K뱅크·우체국·새마을금고·교보증권의 정해진 숫자를 반영했습니다.
  - 입금만 가능한 적금·신탁·ISA를 입금전용으로 분류하고 출금이체 불가로 표시합니다.
  - 쓰지 않게 된 과목 코드를 뺐습니다(하나증권 10자리, 신한투자증권 11자리, 메리츠증권 10자리, 미래에셋증권 12자리).
  - 농협중앙회(012)의 표시 이름을 "지역농축협"으로 바꿨습니다.

  **순위와 신뢰도를 다시 만들었습니다.** 점수와 가중치 대신 `추정 이용자 수 × 10^(일치한 자리 수)`로 비중을 구합니다. 결과에 `share`(0~1)와 `matchedDigits`가 담기고, `confidence`가 `"high"`인 후보는 한 번호에 많아야 하나입니다. `ambiguous`와 `score`는 없어졌습니다. 등록된 형식에서 무작위로 만든 번호로 쟀을 때 확신한 번호 가운데 맞은 비율이 72%에서 90%로 올랐습니다.

  **API를 줄이고 정리했습니다.**

  - 함수는 9개입니다: `detect`, `detectBest`, `createDetector`, `toDetectionPayload`, `getInstitution`, `defineInstitution`, `cmsServices`, `normalizeAccount`, `formatAccount`.
  - `createDetector`는 기관 배열만 받습니다. `extend`·`remove`·`scoring`·`globalRules`·`checkDigitVerifiers`는 없어졌습니다.
  - 기관의 형식을 함수 없이 데이터로만 적습니다. 과목 자리는 템플릿에 `S`로 표시하고, 코드는 `"60~69"`처럼 범위로 적을 수 있습니다.
  - 결과의 `capabilities`를 `services`와 `kind`로 펼쳤고, `toDetectionPayload`와 모든 어댑터의 `detectionSchema`도 같은 모양입니다.
  - `searchInstitutions`, `pickPattern`, `patternTemplate`, `defineSubject`, `defineBranchRule`, `extractSubject`, `extractIdentifier`, `prevalence`와 0.6에서 deprecated였던 함수를 뺐습니다.

  **아주 긴 입력에서 계좌번호 스키마가 오래 멈추던 문제를 고쳤습니다.** zod와 valibot의 `accountSchema`는 숫자가 아닌 긴 문자열을 받으면 길이의 제곱만큼 시간을 썼습니다(4만 자에 약 1초). 서버에서 요청 본문을 검사한다면 꼭 올려 주세요.

  `detect`는 세 배쯤 빨라졌고 전체 기관의 번들 크기도 줄었습니다.

## 0.6.0

### Minor Changes

- 81eec3b: 금융결제원 2026.12.07 계좌번호 체계를 반영합니다. 새마을금고 신계좌는 첫 숫자가 9일 때만 인정하고 미등록 기관으로 향하는 분기는 원래 기관의 근거와 점수에서 제외합니다. 상호저축은행 5곳의 부가서비스 예외와 현대차증권 10자리 형식을 반영합니다.

  후보 순위와 모호성, 과목, 출금이체 안내가 달라질 수 있습니다. 업그레이드 전에 [0.6.0 마이그레이션 안내](https://github.com/dydals3440/korean-account/blob/v0.6.0/docs/migration.md#05x--060)를 확인하세요.

## 0.5.3

### Patch Changes

- c581aa6: pnpm 보안 패치를 적용하고 최신 TypeScript와 tsdown으로 패키지를 다시 빌드합니다. 배포 전에 의존성이 새로 요청한 권한을 검사합니다. 공개 API와 Node.js 지원 범위는 그대로입니다.

## 0.5.2

### Patch Changes

- e07fa0f: 개발 의존성과 배포 도구를 업데이트하고 CI와 배포 단계에서 낮은 등급의 취약점도 검사해요. 공개 API와 계좌번호 판별 규칙은 그대로예요.

## 0.5.1

### Patch Changes

- a9d10fd: 개발 의존성의 보안 패치를 적용했습니다. `cross-spawn` 7.0.6은 Windows에서 배치 파일을 실행할 때 명령 주입이 가능한 취약점(GHSA-ghv9-86vm-4v8m, critical)이 있어 7.1.2로 올렸습니다. 나머지 devDependencies(`oxlint`, `oxfmt`, `vite`, `@changesets/cli`, `@types/node`)와 pnpm 12.25.1도 최신으로 맞췄습니다.

  배포되는 코드·타입·런타임 동작은 바뀌지 않습니다. 개발 도구 쪽 변경입니다.

## 0.5.0

### Minor Changes

- eeb2ddb: 검증 어댑터 5종(zod·valibot·yup·arktype·standard-schema)에 같은 팩토리와 변환 헬퍼를 추가했습니다.

  - `createAccountSchema({ messages })`: 계좌번호 메시지를 키별로 덮어씁니다. 생략하거나 `undefined`로 둔 키는 한국어 기본값을 씁니다.
  - `createInstitutionIdSchema(ids)`, `createDetectionSchema(ids)`: 커스텀 detector의 기관 ID로 검증하고, 출력 타입도 그 ID 유니온으로 좁혀집니다.
  - `toDetectionPayload(result)`(루트): `DetectionResult`를 JSON으로 보낼 수 있는 `DetectionPayload`로 바꿉니다. 모든 어댑터의 `detectionSchema`가 이 결과를 그대로 통과시킵니다.
  - `detectionSchema`가 `ambiguous`와 `capabilities.services`를 선택 필드로 받습니다. 기존 payload도 그대로 통과합니다.
  - 메시지는 한 곳(`MESSAGES`)에서 관리해 다섯 어댑터의 기본 메시지가 같습니다. standard-schema 어댑터에 흩어져 있던 문구도 이 목록으로 옮겼습니다.
  - `accountSchema`가 전각 숫자(`０–９`)와 전각 하이픈을 받습니다. `detect`가 받는 입력과 같습니다.
  - 문자열이 아닌 입력(`null`, 숫자 등)은 다섯 어댑터 모두 `required` 메시지로 거부합니다.
  - arktype 어댑터를 객체 스키마 안에 넣어도 메시지 앞에 필드 경로가 붙지 않습니다.
  - zod `accountSchema`는 `ZodString`이라 zod 3·4 모두에서 `z.input`·`z.infer`가 `string`입니다. 각 어댑터의 추론 타입은 peer 하한 버전에서도 소비자 검사로 확인합니다.
  - `detectionSchema`는 다섯 어댑터 모두 `DetectionPayload` 밖의 키를 모든 단계에서 지우고(zod·valibot 기본 동작과 같음), 선택 필드에 명시한 `undefined`를 받습니다. yup은 `strict: true`로 검증하면 변환 단계를 건너뛰므로 키가 남습니다.
  - yup `institutionIdSchema`와 리터럴 스키마가 숫자·`null`에도 라이브러리 메시지를 냅니다.
  - 크기 예산: yup·arktype 1.75 kB, standard-schema 2 kB(실측 1.67·1.69·1.91 kB). 키 정리 함수가 늘어난 몫입니다.

- a040c5d: 평가 기준을 근거 중심으로 바로잡았습니다. 점수·신뢰도·후보 목록이 달라질 수 있으니 [마이그레이션 가이드](https://github.com/dydals3440/korean-account/blob/v0.6.0/docs/migration.md#04x--050)를 확인하세요.

  - 식별자·과목 코드·조건 분기 중 어떤 근거도 없는 후보는 항상 `low`입니다. 무작위 12자리가 수협 `medium`으로 나오던 오탐을 고쳤습니다.
  - 같은 자리를 식별자와 과목으로 함께 선언한 패턴은 큰 점수 하나만 더합니다(예: 신한 `110-436-387740` 14점 → 9점, 여전히 `high`).
  - 분기 규칙 가산점은 근거 있는 후보에만 붙고, "그 외" 분기는 `BranchRuleResult.isFallback: true`로 근거에서 제외합니다.
  - `DetectionResult.ambiguous`: 같은 신뢰도 등급에 다른 기관 후보가 있으면 `true`입니다. 옵션 필터나 `limit`으로 숨긴 기관도 셉니다.
  - 후보는 신뢰도 등급을 먼저 보고 정렬합니다. 근거 없는 `low` 후보가 점수만 높아서 근거 있는 후보보다 앞에 오지 않습니다.
  - 한 기관 안에서 대표 패턴을 고를 때도 근거 있는 패턴을 먼저 고릅니다. 입력 중인 14자리 가상계좌가 같은 점수의 13자리 패턴 때문에 `low`로 나오던 문제가 사라집니다.
  - `extend({ scoring })`에서 `undefined`로 둔 가중치는 기존 detector의 값을 유지합니다.
  - 전각 숫자(`０–９`)를 ASCII 숫자로 인정합니다.
  - `scoring` 가중치가 유한한 0 이상 숫자가 아니거나 `limit`이 0 이상 정수·`Infinity`가 아니면 `RangeError`를 던집니다. `undefined`는 기본값으로 처리합니다.

- b262918: 내부 구조를 계층별 모듈로 재편했습니다. 공개 export 목록은 그대로입니다.

  - `detect()`의 반환 타입을 `readonly DetectionResult<RegisteredInstitution>[]`로 명시해 타입 선언과 IDE 표시가 짧아졌습니다.
  - 어댑터(`korean-account/zod` 등)의 타입 선언이 더 이상 기관 레지스트리 선언을 포함하지 않습니다.
  - `Detector.remove`가 등록된 기관 id를 자동완성하고, `extend` 옵션 타입을 `ExtendDetectorOptions`로 공개합니다.
  - `patternTemplate`이 잘못된 템플릿에 `TypeError`를 던지고, 메시지가 `korean-account:`로 시작합니다.
  - 탐지 결과에 과목이 없으면 `subject` 키를 생략합니다(이전에는 `undefined` 값으로 존재).
  - 분기 규칙 상수 8개(`kb11FirstDigit` 등), `scoreToConfidence`, `normalizeSubject`를 deprecated 처리했습니다. 1.0에서 제거합니다.

- fa499b0: 결과에 같은 기관이 한 번만 나옵니다. 0.4.0에서 정한 "분기로 같은 기관이 된 중복 후보 유지" 방침을 뒤집는 변경입니다.

  - 분기 규칙이 다른 기관의 패턴을 같은 기관으로 재배정하면, 옵션으로 거른 뒤 남은 해석 중 순위가 가장 높은 하나만 남깁니다(예: `212-345678901`의 수협중앙회). `limit`은 이제 기관 수를 셉니다.
  - 정렬 키에 근거 유무를 추가했습니다(신뢰도 등급 → 근거 유무 → 점수 → 사전확률 → 계좌 종류). 같은 `low`끼리는 식별자·과목·분기 조건이 맞은 후보가 길이만 맞은 후보보다 앞에 옵니다. 모든 키가 같으면 다른 기관에서 재배정된 패턴보다 그 기관 자신의 패턴을 남겨 결과가 기관 순서에 좌우되지 않습니다.
  - `ambiguous`는 기관마다 가장 높은 등급 하나로 셉니다. 지워진 하위 등급 중복 때문에 다른 기관이 모호하다고 잘못 표시되던 경우(예: `222627308617`의 경남은행)가 사라집니다.

- 0d9d8b0: `detect(input, { partial: true })`로 입력 중인 앞자리에서 후보를 제안합니다(기본값 `false`).

  - 입력보다 2자리 이상 긴 형식도 채점합니다. 예를 들어 `3333`만 입력해도 카카오뱅크가 1순위로 나옵니다. 끝 4자리를 덜 입력했을 때 정답 기관이 top-5에 드는 비율은 6%에서 60%로 오릅니다.
  - 앞자리 일치는 식별자·과목 점수의 절반만 받아 항상 `low`입니다. 목록으로만 보여 주고 미리 선택하거나 유료 조회를 호출하지 마세요.
  - 완성된 번호의 결과는 partial 여부와 같으므로 입력하는 내내 켜 둬도 됩니다. 등록한 검증번호 검증기는 짧은 숫자열도 받을 수 있습니다.

- 2327d98: 금융결제원 CMS 계좌번호체계 2026.05.08 수정본(2026.11.11 게시)으로 레지스트리를 다시 대조하고, PDF의 서비스 열을 데이터로 반영했습니다.

  - `capabilities.services`: 패턴의 PDF 서비스 4열(가상계좌 가능여부·출금이체·입금이체·부가서비스)을 돌려줍니다. 과목별 괄호 예외도 반영합니다.
  - `capabilities.allowsWithdrawal`은 과목의 입금전용 각주와 PDF 출금이체 열을 따릅니다. 농협·지역농협 가상계좌, 국민 9로 시작하는 11자리·연계 90, 우체국 14자리 기타 코드가 `true`로 바뀝니다.
  - `subject.allowsWithdrawal`과 `capabilities.allowsWithdrawal`은 한 번 계산한 같은 값입니다. 서비스 열이 없는 커스텀 패턴에서는 0.4.x처럼 가상·평생·입금전용 계좌를 출금 불가로 봅니다.
  - `cmsServices()` 헬퍼와 `AccountPattern.services`·`Subject.services`로 커스텀 기관도 서비스 열을 선언할 수 있습니다.
  - 데이터 정정: 국민 과목 26(연계)·11자리 분리, 씨티 10자리(구 씨티), 아이엠 14자리 입금전용 과목, 우체국 12자리(신계좌)·14자리 기타 코드, 미래에셋 230 계좌, 하나 610 적용일, 우리 18·92·경남·광주·하나 CMA 분류, 누락된 적용일을 바로잡았습니다. 자세한 근거는 `docs/source-audit.md`에 있습니다.

- b5a0def: 공개 타입의 null·undefined 규칙을 통일하고, 커스텀 기관 정의에서 생기던 타입 구멍을 막았습니다.

  - **바뀌는 동작**: `extractIdentifier`가 식별 자리가 없거나 입력이 그 자리를 다 채우지 못하면 `""`나 일부 숫자 대신 `null`을 돌려줍니다. `extractSubject` 등 찾지 못하면 `null`을 돌려주는 다른 조회 함수와 같은 규칙입니다.
  - `Subject.services`에 `{ directDebit: undefined }`처럼 값을 비워 넘기면 `capabilities.services.directDebit`가 타입은 `boolean`인데 실제로는 `undefined`가 되던 문제를 고쳤습니다. 이제 키마다 병합해서 패턴 값을 유지합니다.
  - `Institution`·`AccountPattern`·`Subject`·`BranchRuleResult`의 선택 필드가 `undefined`를 명시적으로 받습니다. `exactOptionalPropertyTypes`를 켠 프로젝트에서도 조건부 값을 그대로 넘길 수 있습니다.
  - `DetectionResult.subject`가 `ResolvedSubject` 타입입니다. 런타임에 항상 채워져 있던 `label`·`allowsWithdrawal`·`virtual`을 타입에서도 `undefined` 없이 읽을 수 있습니다.
  - `patternTemplate`이 하이픈만 있거나(`"---"`), 앞뒤에 붙거나(`"-XXXX"`), 겹친(`"XX--X"`) 템플릿을 `TypeError`로 거부합니다. 이전에는 이런 템플릿이 아무 1자리 입력과 일치했습니다.
  - 기관 없이 `extend({ scoring })`만 호출해도 결과의 기관 ID 타입이 `string`으로 넓어지지 않고 기존 유니온을 유지합니다.

## 0.4.1

### Patch Changes

- b3293e2: arktype 2.1.0 등 peer 범위의 하위 버전에서 institutionIdSchema의 오류가 한국어 메시지 대신 `$ark.message`로 표시되던 문제를 수정합니다. 수락·거부 판정과 공개 타입은 바뀌지 않습니다.

## 0.4.0

공개 함수·export·Node/peer 지원 범위는 유지하며, 검출 결과와 패키지 파일 구성이 달라지는 minor 릴리스입니다. 업데이트 전 [마이그레이션 안내](https://github.com/dydals3440/korean-account/blob/v0.4.0/docs/migration.md)를 확인해주세요. PDF 정정의 근거와 유지한 호환 정책은 [대조 기록](https://github.com/dydals3440/korean-account/blob/v0.4.0/docs/source-audit.md)에 정리했습니다.

관련 PR: #72, #73, #74, #75, #76, #77, #78.

### Minor Changes

- 04dcc06: 기관 분기 후 최종 반환 기관에 include·exclude·categories를 적용합니다. 기존 수협 등의 결과가 필터 밖 기관으로 새던 동작을 수정하며, 같은 기관으로 분기한 중복 후보는 보존합니다. 포함·제외가 겹치면 제외가 우선합니다. 0.3의 후보 목록에 의존하는 소비자는 필터 결과를 다시 확인해주세요.
- 6b39a5e: 다섯 검증 어댑터의 detectionSchema.score를 유한한 0 이상 숫자로 통일합니다. 이전에 일부 어댑터가 허용하던 NaN과 무한대는 거부합니다. 0·소수·최대 유한 숫자는 계속 허용하며 다른 형변환·오류 구조는 유지합니다.
- 7a21a13: PDF p.8에 따라 광주 13자리의 109를 국고에서 보통예금으로 정정합니다. 12자리의 109는 국고로 유지합니다.
- 51299e6: HSBC 12자리의 과목 위치에 PDF p.10의 69개 코드를 추가합니다. 알려진 과목의 추출·가산점·confidence·후보 순위가 달라집니다. 미참가는 부가서비스에 관한 표시로 명확히 설명합니다.
- b61a51b: 제주 12자리의 식별자를 PDF p.8에 열거된 25개로 제한합니다. 기존 700–779 범위 중 나머지 55개는 식별자 가산점을 받지 않으므로 점수·confidence·순위가 달라집니다. 길이 후보 자체는 유지될 수 있습니다.
- b9625f3: 케이뱅크 전화번호 연결 13자리를 PDF p.13대로 2-3-4-4 형식과 incoming-only로 정정합니다. formatted·kind·출금 capability가 바뀌며 가상 가능 표시만으로 virtual을 일괄 true로 바꾸지는 않습니다.
- 8faea0d: PDF p.1에 따라 산업은행 010을 국고에서 저축성 과목으로 정정합니다. category와 기본 label이 달라지며 점수·기존 출금 flag는 유지합니다.
- 3dda946: 교보 11자리의 구계좌(첫 숫자 0)·신계좌(0 이외)를 PDF p.16·20대로 구분합니다. 통과한 additionalRules의 기존 규칙 가산점 +1이 적용되어 점수·종류·과목·순위가 달라질 수 있습니다.
- c0612fe: npm에는 dist·짧은 README·변경 이력·라이선스 고지만 포함합니다. 상세 DOCS와 영어 본문은 GitHub docs로 연결하며 루트 영어 README는 안내 파일로 유지합니다. 시연 이미지 경로는 docs/assets/showcase.gif로 이동합니다. 패키지 내부 DOCS.md를 읽던 소비자는 GitHub 문서 링크로 이전해주세요. JS 소스맵은 유지합니다.
- ec9e889: PDF p.5에 따라 SC 일반·가상 과목 15 계좌를 10자리에서 11자리로 정정합니다. 과목 16의 14자리는 유지합니다. 10자리 입력은 근접 후보로 남을 수 있지만 정확 길이 점수·포맷·순위가 달라집니다.
- 320c1b8: 신한 298을 PDF p.12·20의 청년희망펀드 공익신탁에 맞춰 trust로 정정합니다. category·label은 달라지고 기존 출금 제한은 유지됩니다.
- a9b60d6: 신한 통합 14자리에서 901 계좌형태를 제외하는 PDF p.12 조건을 반영합니다. 별도 구계좌 901 패턴은 유지하므로 동일 번호의 신한 후보가 모두 사라지는 것은 아닙니다. 통합 패턴에는 기존 additionalRules 성공 가산점 +1이 적용됩니다.
- 701cff2: PDF p.9 각주에 따라 신협 110·177의 출금 capability를 false로 정정합니다. 기존 종류·과목 분류·가상 flag·점수는 유지합니다.

### Patch Changes

- 22a6461: 수동 PURE 표기를 제거하고 모듈별 빌드와 sideEffects 설정을 유지합니다. 공개 API와 실행 결과는 변경하지 않습니다.
- 622abf5: vendoring한 Standard Schema 타입의 원저작권과 MIT 고지를 배포물에 포함합니다. 런타임 동작과 공개 타입은 변경하지 않습니다.

## 0.3.1

### Patch Changes

- npm 자동 배포를 Trusted Publishing(OIDC)으로 복구합니다. 이전 배포는 저장 토큰의
  2FA 요구로 실패했습니다. 기존 GitHub 연결을 사용하므로 npm 토큰 갱신이 필요 없습니다.
- 개발·배포 환경을 Node 24 LTS / pnpm 12로 갱신하고 개발 의존성을 최신 정식 버전으로
  업데이트했습니다. 사용자 Node 하한은 **22.12.0**, optional peer 지원 범위와
  공개 API·런타임 동작은 그대로 유지됩니다.
- ArkType 어댑터의 타입 import에 ESM resolution mode를 명시합니다. CommonJS 소비자가
  TypeScript의 `Node16` 모드에서 `korean-account/arktype`을 사용할 때 발생하던
  ESM 타입 해석 오류를 수정합니다. ESM 선언은 TypeScript 5.1에서도 읽을 수 있도록
  불필요한 import attribute를 제거합니다.
- 배포물의 ESM/CJS·타입 해석을 실제 tarball로 검사합니다. 정확한 peer 최소 버전과
  최신 지원 버전, peer 없는 코어·Standard Schema 사용, npm 0.3.0과의 호환성을 검증합니다.

기존 0.3.0 사용자는 API나 설정을 바꿀 필요 없이 업데이트할 수 있습니다.

## 0.3.0

### Minor Changes

- 1d1d529: 검증 어댑터 패밀리 — valibot · yup · arktype · standard-schema 추가.

  - `korean-account/valibot` (peer `^1.0.0`) · `korean-account/yup` (peer `^1.4.0`) · `korean-account/arktype` (peer `^2.1.0`) — 기존 `korean-account/zod` 와 동일한 5개 스키마(`accountSchema`/`institutionIdSchema`/`accountKindSchema`/`subjectCategorySchema`/`detectionSchema`)를 내보낸다. peer 는 전부 optional.
  - `korean-account/standard-schema` — StandardSchemaV1 을 의존성 0 으로 직접 구현. TanStack Form·tRPC v11 등 Standard Schema 를 받는 모든 프레임워크에서 peer 설치 없이 동작.
  - 하나의 계약 테스트가 다섯 어댑터의 통과/거부 동작 동일성을 강제한다. 검증 규칙·한국어 메시지는 `adapters/shared` 단일 출처.
  - 어댑터별 번들 실측 (min+brotli, registry 미포함): valibot 1.19KB · yup 0.99KB · arktype 0.99KB · standard-schema 1.51KB.
  - 기존 API 변경 없음.

## 0.2.0

### Minor Changes

- 44f3852: 0.2.0 — 전면 재구조화. 자세한 마이그레이션은 아래 표 참고.

  **Breaking (0.x 마이너, semver 상 허용)**

  | 이전                                               | 이후                                                                                             |
  | -------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
  | `detectAccount(input, opts)`                       | `detect(input, opts)`                                                                            |
  | `normalize(input)`                                 | `normalizeAccount(input)`                                                                        |
  | `createPatternTemplate(t)`                         | `patternTemplate(t)`                                                                             |
  | `institutionById(id)` / `institutionByCode(code)`  | `getInstitution(idOrCode)` — 등록 literal 은 non-null 반환                                       |
  | `pickInstitutions(f)` / `pickInstitutionsByIds(f)` | `searchInstitutions(f)`                                                                          |
  | `createDetector({ institutions, ...opts })`        | `createDetector(institutions, opts?)`                                                            |
  | `defaultDetector`                                  | 삭제 — `detect`/`detectBest` 사용, 커스텀은 `createDetector(institutions)`                       |
  | `korean-account/schema`                            | `korean-account/zod` (내용 동일)                                                                 |
  | `Position` 타입                                    | `DigitSpan`                                                                                      |
  | `CreateDetectorInput`                              | `CreateDetectorOptions`                                                                          |
  | `PickInstitutionsFilter`                           | `SearchInstitutionsFilter`                                                                       |
  | `Institution.priority` (0~100 큐레이션)            | `Institution.userBaseMillions` 기반 `prevalence()` 계산 — `priority` 는 수동 오버라이드로만 유지 |
  | `engines.node >= 20.19`                            | `>= 22.12` (Node 20 EOL)                                                                         |

  **추가**

  - 57개 기관 named export (`kb`, `shinhan`, `toss`, …) + `banks`/`nonBanks`/`securities` — `createDetector([kb, shinhan])` 이 실제로 tree-shake 됨 (3.6 KB vs 전체 10 KB, min+brotli). dist 를 모듈 단위(preserveModules)로 배포.
  - `prevalence()` export — 동점 tie-break 사전확률 (실측 고객 수 기반, DOCS A.4).
  - 카카오뱅크 `3333`·`7979` 프리픽스를 core 반영 (`3333-…` → 카카오뱅크 high).

  **데이터 — CMS PDF (2026.05.08) 전수 대조 감사**

  케이뱅크 12d 실계좌·우체국 13d·아이엠뱅크 7~11d·미래에셋 8/9/12/13d 등 누락 패턴 추가, 전북·경남·유안타·KB증권·교보 검증번호 자리 정정, 농협 13d 계좌구분 게이트, 입금전용·가상 플래그 일괄 정정 등 30여 건.

## 0.1.3

### Patch Changes

- 7f50ef5: chore: 개발/CI 툴체인 유지보수 업데이트

  - devDependencies: typescript 5.9→6.0, @types/node 22→26, @biomejs/biome 2.4→2.5, tsdown 0.22.4→0.22.8, @arethetypeswrong/core 0.18.4→0.18.5
  - GitHub Actions: actions/checkout v5→v7, actions/setup-node v5→v7, pnpm/action-setup v5→v6.0.9, actions/labeler v5→v6.2.0
  - dependabot: npm·github-actions 업데이트를 각각 한 그룹으로 묶음 (메이저 포함, zod 메이저는 제외 유지)

  소비자 영향 없음: 런타임 의존성 0개이며 typescript/@types/node 는 devDependency 전용이다. 새 툴체인으로 빌드한 `dist/` 는 npm 0.1.2 배포본과 바이트 단위로 동일함(attw strict + publint 통과)을 확인했다. 공개 API·런타임 동작 변화 없음.

## 0.1.2

### Patch Changes

- 8c37605: README 의 거짓 예제를 고치고, 문서 주장을 테스트로 못 박습니다.

  v0.0.3 부터 README 는 이렇게 적고 있었습니다.

  ```ts
  detectBest("3333-12-3456789");
  // → "카카오뱅크" "new" "high"   ← 거짓
  ```

  실제 반환값은 **신한은행 / low** 입니다. 카카오뱅크 13자리 패턴(`3333-XX-XXXXXXX`)은 PDF 에 식별 코드가 없어 길이 적합(3점)만으로 경쟁하고, 같은 3점에서 `priority` 가 높은 신한은행이 1순위가 됩니다.

  - 두 README 의 빠른 시작 예제를 실제로 `high` 가 나오는 `1002-123-456789` (우리은행) 으로 바꿨습니다.
  - 식별 코드가 없는 기관의 동작을 "한계" 로 명시하고, `include` 로 좁히는 방법을 안내합니다.
  - **`src/readmeExamples.spec.ts` 신설** — README 의 모든 코드 예제가 주장하는 값을 단언합니다. 문서가 다시 코드와 어긋나면 CI 가 실패합니다.

  런타임 코드 변경은 없습니다 (문서·테스트만). `detect()` 출력은 그대로입니다.

## 0.1.1

### Patch Changes

- 9ccce20: 0.1.0 에서 실수로 제거한 패턴 필드 4개를 되돌립니다.

  `identifiers` / `subjects` 배열이 없으면 `identifierPosition` / `subjectPosition` 도 죽은 선언이라고 판단해 지웠습니다. **틀렸습니다.** 점수 가산에는 쓰이지 않지만, 두 필드는

  - 공개 API `extractIdentifier(digits, pattern)` · `extractSubject(digits, pattern)` 가 읽고
  - `DetectionResult.matchedPattern` 으로 그대로 노출됩니다.

  그 결과 12자리 수협 계좌에서 `extractIdentifier` 가 `"965"` 대신 **빈 문자열** 을 반환했습니다.

  ```ts
  // 0.0.3
  extractIdentifier("965182960583", result.matchedPattern); // "965"
  // 0.1.0  ← 회귀
  extractIdentifier("965182960583", result.matchedPattern); // ""
  // 0.1.1  ← 복구
  extractIdentifier("965182960583", result.matchedPattern); // "965"
  ```

  되돌린 필드: 수협 12자리 `identifierPosition`, HSBC · DB증권 · 우리투자증권의 `subjectPosition`.

  **검증**: npm 의 `0.0.3` 을 받아 21,005개 입력에 대해 12가지 옵션 조합으로 `JSON.stringify` 바이트 대조했습니다. `minScore` 를 기본값(1)보다 높게 지정한 경우(0.1.0 의 의도된 `branchRule` 수정)를 제외하면 **차이 0건** 입니다.

  원인이 된 데이터 불변식(`position ⟺ 배열`)도 올바른 한 방향(`배열 ⇒ position`)으로 고쳤고, `extractIdentifier` 회귀 테스트를 추가했습니다.

## 0.1.0

### Minor Changes

- 55b9ec9: 분기 규칙(`branchRule`)이 적중한 후보가 `minScore` 컷오프에 조기 탈락하던 문제를 고쳤습니다.

  > ⚠️ **BREAKING CHANGE (동작)** — `detectAccount` / `detectBest` 에 `options.minScore` 를 기본값(1)보다 높게 지정한 경우 결과가 달라집니다. 기본 옵션 사용자는 영향이 없습니다 (아래 실측 표 참조).

  `branchRuleMatch` 보너스(+2)가 `minScore` 검사 **뒤에** 적용되고 있었습니다. 그래서 "분기 규칙 덕에 `minScore` 를 넘겼어야 할 후보" 가 보너스를 받아보지도 못하고 잘려 나갔습니다. 분기 규칙은 PDF 가 명시한 강한 식별 신호이므로, 보너스를 먼저 얹고 자릅니다.

  **영향 범위 — 24,000 케이스 코퍼스로 실측했습니다.**

  | 옵션                       | 변경된 결과 |
  | -------------------------- | ----------: |
  | 기본값 (`minScore` 미지정) |     **0건** |
  | `minScore: 0`              |     **0건** |
  | `minScore: 5`              |       875건 |
  | `minScore: 8`              |        48건 |

  **후보 920건이 복구되고 사라진 후보는 0건** 입니다. `limit` 에 걸린 꼬리에서 동점 후보가 교체된 3건을 제외하면 상위 후보 순서는 그대로입니다.

  ### 함께 고친 것
  - `normalizeSubject` 가 `lifetime` kind 를 출금 차단으로 보지 않아, `subject.allowsWithdrawal` 은 `true` 인데 `capabilities.allowsWithdrawal` 은 `false` 인 모순이 났습니다. 이제 `computeCapabilities` 와 같은 정의를 씁니다. 기본 레지스트리에는 `lifetime` + `subjects` 를 동시에 가진 패턴이 없어 **출력 변화는 0건** 이며, 커스텀 기관에만 영향이 있습니다.
  - 아무 효과도 없던 죽은 선언 4개를 제거했습니다 — `subjects` 없는 `subjectPosition` 3개(HSBC, DB증권, 우리투자증권), `identifiers` 없는 `identifierPosition` 1개(수협 12자리). 런타임 동작은 그대로입니다.
  - 데이터 레지스트리 불변식 테스트 923개를 추가했습니다. 위 죽은 선언들은 이 테스트가 없어 아무 신호 없이 존재했습니다.

- 1917393: zod v4 지원을 실제로 성립하게 만들고, 배포되던 깨진 타입 선언을 고쳤습니다.

  ### 배포되던 `.d.ts` 가 깨져 있었습니다

  `index.d.ts` / `schema.d.ts` 가 끝내 emit 되지 않는 `helpers-*.d.ts` 청크를 import 하고 있었습니다. 소비자는 `Cannot find module './helpers-CHbaQZwO.js'` 를 만났을 것입니다. `publint` 는 이걸 잡지 못합니다.

  원인은 tsdown 이 d.ts 를 ESM 패스 안에서 생성하면서 `codeSplitting.groups` 를 d.ts 에도 적용하는 것이었습니다 (0.22.0 · 0.22.4 모두 재현). JS 와 d.ts 를 별도 빌드로 분리했습니다.

  이제 `pnpm build` 가 **attw(strict) + publint** 를 관문으로 실행합니다.

  ### `zod@^4` 는 타입 레벨에서 거짓이었습니다

  `peerDependencies` 는 `^3.23.0 || ^4.0.0` 을 광고했지만, 생성된 `dist/schema.d.ts` 가 v3 전용 타입을 하드코딩했습니다 — `z.ZodEffects` ×4 (v4 에서 제거됨), 튜플형 `z.ZodEnum`. devDep 이 zod v3 이라 CI 가 구조적으로 잡을 수 없었습니다.

  증상은 시끄러운 에러가 아니라 **조용한 붕괴** 였습니다. 대부분의 소비자가 쓰는 `skipLibCheck: true` 아래서 `tsc` 는 통과하지만 스키마 타입이 `any` 로 무너져 검증 기능을 잃습니다.

  - 모든 스키마 export 에 버전 중립 타입(`ZodType<T>`)을 명시했습니다.
  - `institutionIdSchema` 은 `z.custom` 으로 바꿨습니다. v3 의 `.refine((v): v is InstitutionId => …)` 는 타입 서술로 출력을 좁히지만 v4 의 `.refine` 은 좁히지 않아, 같은 코드가 두 메이저에서 다른 타입을 냅니다.
  - CI 에 zod v3 / v4 매트릭스를 추가했습니다. 광고한 것을 실제로 검증합니다.

  ### 추가된 것 (additive)

  `.options` / `.enum` 접근자가 타입 표면에서 사라진 것을 상쇄하고, 리터럴 유니온의 이중 정의를 컴파일 타임에 결박합니다.

  - `ACCOUNT_KINDS`, `SUBJECT_CATEGORIES`, `INSTITUTION_CATEGORIES`, `CONFIDENCE_LEVELS` — `as const satisfies readonly X[]` + 양방향 exhaustiveness 테스트.
  - `korean-account/schema` 에 `DetectionPayload` 타입.
  - `typesVersions` — `moduleResolution: "node"` (node10) 소비자가 `korean-account/schema` 타입을 해석할 수 있게. attw strict 가 이 갭을 잡아냈습니다.

  ### ⚠️ BREAKING CHANGE (타입 전용)

  `korean-account/schema` 의 스키마 선언 타입이 zod 구체 타입에서 `ZodType<T>` 로 바뀝니다. **런타임 동작과 `parse` / `safeParse` 결과 타입은 그대로** 이지만, zod 고유 접근자는 타입에서 사라집니다.

  ```ts
  // before
  accountKindSchema.options; // readonly ["new", "old", ...]

  // after — 새로 export 된 상수를 쓰세요
  import { ACCOUNT_KINDS } from "korean-account";
  ACCOUNT_KINDS; // readonly ["new", "old", ...]
  ```

  영향받는 접근자: `.options` · `.enum` · `.innerType()` · `.shape`. 스키마를 `parse` / `safeParse` / zod 조합에만 쓴다면 아무것도 바꾸지 않아도 됩니다.

  ### 하위호환

  공개 export 는 **5개 추가, 0개 제거** 입니다 (스냅샷 테스트로 강제). 런타임 동작은 불변입니다.

- 55b9ec9: `Detector.extend()` 가 `scoring` 과 `checkDigitVerifiers` 를 받습니다.

  지금까지 `extend()` 는 `institutions` 와 `globalRules` 만 받았습니다. 커스텀 기관을 추가해도 **그 기관의 체크디지트 verifier 를 등록할 길이 없어** `createDetector` 로 되돌아가야 했습니다.

  ```ts
  defaultDetector.extend({
    institutions: [myBank],
    checkDigitVerifiers: { "my-bank": verifyMyBank },
    scoring: { identifierMatch: 6 },
  });
  ```

  `scoring` 은 기존 가중치 위에 얕게 병합되고, `checkDigitVerifiers` 는 기존 맵과 합쳐집니다 (같은 id 는 교체). 둘 다 생략하면 기존 설정이 그대로 이어집니다.

  ### 내부 정리 (공개 API 불변)
  - `_internal/` 이 사실상 공개 API 였습니다 — `kb11FirstDigit`, `toss12First1719` 등 8개 분기 룰과 `scoreToConfidence`, `normalizeSubject` 가 `_internal` 이라는 이름 아래 semver 로 얼어붙어 있었습니다. 파일을 `src/rules/`, `src/subjects/`, `src/confidence/` 로 옮겼습니다. **export 목록은 68개 그대로입니다** — 값은 `src/index.spec.ts` 스냅샷이, 타입은 `src/index.types.spec.ts` 가 강제합니다.
  - 아무도 import 하지 않으면서 테스트 픽스처를 re-export 하던 죽은 배럴 `src/_internal/index.ts` 를 삭제했습니다.
  - 구현·반환되지만 한 번도 호출되지 않던 내부 함수 `DetectorIndex.byLength()` 를 제거했습니다.
  - `AccountPattern.checkDigitPosition` 을 `@deprecated` 로 표시했습니다. 152개 패턴 중 하나도 채우지 않고 어떤 코드 경로도 읽지 않지만, 커스텀 기관 정의에서 넘기고 있을 수 있어 제거하지 않았습니다.
  - `pickInstitutions` / `pickInstitutionsByIds` 의 축자 중복(include/exclude 필터)을 공통 헬퍼로 추출했습니다.

### Patch Changes

- 55b9ec9: `engines.node` 하한을 `>=22.0.0` 에서 `>=20.19.0` 으로 낮췄습니다.

  산출물의 최고 문법은 `??` 와 `?.` (ES2020) 이고 `node:` 내장 모듈을 하나도 쓰지 않습니다. Node 22 하한에는 근거가 없었습니다.

  빌드 도구(tsdown)가 `^22.18.0 || >=24.11.0` 을 요구하지만 **그건 툴체인의 제약이지 산출물의 제약이 아닙니다.** CI 에 `runtime` 잡을 두어 Node 22 로 빌드한 `dist` 를 **Node 20 에서 직접 실행** 해 ESM·CJS 양쪽을 검증한 뒤 하한을 낮췄고, 빌드에 `target: "es2020"` 을 명시해 다시 어긋나지 않게 했습니다.

  기존 Node 22+ 사용자에게는 영향이 없습니다 (하한을 낮추기만 함).

  ### 저장소 하드닝
  - `.github/dependabot.yml` 신설 — npm · GitHub Actions 주간 갱신.
  - GitHub Actions 를 모두 커밋 SHA 로 고정했습니다. `changesets/action@v1` 은 태그가 아니라 force-push 가능한 브랜치를 가리키고 있었습니다.
  - `ci.yml` 에 `permissions: contents: read` 를 추가했습니다 (세 워크플로 중 유일하게 없었습니다).
  - `.nvmrc` 가 `lts/*` 라 CI 와 조용히 어긋날 수 있었습니다. `22` 로 고정하고 워크플로가 `node-version-file` 로 읽게 했습니다.
  - `.gitignore` 에 `.npmrc`, `.env.*`, `*.pem`, `*.key` 를 추가했습니다.
  - PR 제목 Conventional Commits 검사 워크플로를 추가했습니다 (`CONTRIBUTING.md` 가 의무화하지만 강제 도구가 없었습니다).

- 570223a: 번들 트리셰이킹 복구 — `normalize` 하나만 import 해도 기관 레지스트리 94 KB 가 통째로 딸려 오던 문제를 고쳤습니다.

  `sideEffects: false` 와 `treeshake: true` 가 켜져 있었지만 실제로는 동작하지 않았습니다. `defaultDetector` 가 최상위 함수 호출(`createDetector({ institutions })`)이라 번들러가 순수성을 증명하지 못해, 레지스트리를 모든 소비자 번들에 고정시키고 있었습니다.

  **공개 API·런타임 동작은 전혀 바뀌지 않습니다.** 소비자 번들 크기만 줄어듭니다 (esbuild, minify, gzip 기준):

  | import                                    |   before |     after |
  | ----------------------------------------- | -------: | --------: |
  | `normalize`                               | 11,546 B | **169 B** |
  | `formatAccount` + `createPatternTemplate` | 11,537 B | **312 B** |
  | `defineInstitution`                       | 11,541 B |  **67 B** |
  | `korean-account/schema`                   |  9,681 B | **926 B** |
  | `detectAccount`                           | 11,560 B |  11,510 B |

  `detectAccount` / `institutionById` 처럼 레지스트리가 실제로 필요한 경로는 그대로입니다.

  바뀐 것:

  - `defaultDetector` 와 `data/index.ts` 의 조회 Map 에 `/* @__PURE__ */` 를 붙였습니다.
  - 레지스트리(`banks` / `nonBanks` / `securities`)와 순수 헬퍼(`createPatternTemplate` 등)를 각각 별도 청크로 분리했습니다. `sideEffects: false` 가 모듈 단위로 동작할 수 있게 됩니다.
  - `korean-account/schema` 가 `institutions` 대신 id 리터럴 배열(`src/data/institutionIds.ts`)만 참조합니다. id 목록 하나 때문에 레지스트리 전체를 끌어오지 않습니다. 두 목록의 동기화는 런타임·타입 양쪽 테스트로 강제됩니다.
  - `declarationMap` 을 껐습니다. `.d.ts.map` 4개는 `sourcesContent` 가 없고 배포되지 않는 `../src/*.ts` 를 가리켜, go-to-definition 이 조용히 실패하는 죽은 파일이었습니다.

- 55b9ec9: 영문 README 추가 및 문서 정확도 수정.

  - **`README.en.md` 신설** + 양쪽 README 상단에 언어 스위처. npm 키워드는 영문(`korean`, `fintech`, `kftc`)인데 문서는 한국어 전용이라, 확장 모델·PDF 충실성 원칙·한계 섹션을 외국인 사용자가 읽을 수 없었습니다.
  - `CODE_OF_CONDUCT.md` 가 스스로를 Contributor Covenant **2.1** 이라 밝히면서 실제로는 1.4 구조(4단계 시행 지침 없음)였고, "비공개 채널로 신고" 라고 쓰면서 그 채널을 정의하지 않았습니다. 진짜 2.1 로 교체하고 신고 이메일을 명시했습니다.
  - `SECURITY.md` 에 지원 버전 표, 응답 목표, 위협 모델(런타임 의존성 0 · 네트워크 I/O 없음 · provenance)을 추가했습니다.
  - JSDoc 드리프트 수정:
    - `ScoringWeights` 의 기본 가중치 목록에서 `branchRuleMatch: 2` 가 빠져 있었습니다.
    - `Subject.allowsWithdrawal` 이 "기본 true" 라고 적혀 있었지만, 실제로는 kind 에서 유도됩니다.
  - README 의 `Node 22+` 표기를 `Node 20.19+` 로, 기관 수 `~57곳` 을 `57곳` 으로 정정했습니다.

## 0.0.3

### Patch Changes

- f11f8d0: 문서·내부 정비 릴리스 — 공개 API 변경 없음 (0.0.2 와 완전 호환)

  - npm 패키지에 `DOCS.md` 포함 — README 의 상세 레퍼런스 링크가 npmjs.com 에서도 동작
  - README API 카탈로그에 누락되어 있던 공개 export 보강 (`normalizeSubject`, `RegisteredInstitution`, `InstitutionIdInput`, 선택자 필터 타입 등)
  - CONTRIBUTING 의 툴체인 표기를 실제 (Node 22+ / pnpm 10) 와 일치하도록 수정
  - 핵심 공개 함수에 `@example` 포함 JSDoc 보강 — 에디터 호버 문서 개선
  - 내부 리팩토링: 중복 패턴 가드를 명명 헬퍼로 통합, 채점 함수를 단일 책임 소함수로 분해 (동작·점수 동일)

## 0.0.2

### Patch Changes

- 056ac84: `zod` 를 `peerDependencies` 로 이동 (optional, `^3.23.0 || ^4.0.0`).

  메인 진입점 (`detectAccount` / `detectBest` / `institutionById` 등) 은 zod 를 require 하지 않으므로 컨슈머는 zod 없이도 그대로 사용 가능. `korean-account/schema` 서브엔트리를 쓸 때만 컨슈머 프로젝트에 zod 가 필요.

  배경 — `dependencies` 로 두면 컨슈머 프로젝트의 zod 인스턴스와 우리 라이브러리 안의 zod 인스턴스가 다르게 resolve 될 때 `instanceof z.ZodType` 같은 동일성 검사가 깨지는 위험. `peerDependencies` 로 옮기면 컨슈머의 zod 단일 인스턴스를 공유.

## 0.0.1

초기 publish. 한국 금융기관 계좌번호 식별·과목 추출 코어 (KFTC CMS PDF 충실).
