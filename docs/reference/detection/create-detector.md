# createDetector

고른 기관만 아는 탐지기를 만듭니다.

```typescript
function createDetector<TInstitution extends Institution>(
  institutions: readonly TInstitution[],
): Detector<TInstitution>;
```

## 사용법

### `createDetector(institutions)`

지원하는 기관이 정해져 있으면 그 기관만 넘기세요. 나머지 기관의 데이터는 번들에서 빠지고, 결과의 기관 ID 타입도 넘긴 기관으로 좁혀집니다.

```ts
import { createDetector, kb, shinhan, toss } from "korean-account";

const detector = createDetector([kb, shinhan, toss]);

const best = detector.detectBest("110-123-456789");
best?.institution.id; // => "shinhan"
```

탐지기는 **넘긴 기관끼리만** 비교합니다. 위 탐지기는 우체국을 모르므로 `110-123-456789`를 신한은행으로 확신합니다. 지원하지 않는 기관의 계좌일 가능성까지 알려 주려면 전체 기관으로 찾고 `include`로 거르세요.

내장 기관에 직접 만든 기관을 더하거나, 내장 기관을 바꿀 수도 있습니다. 같은 ID가 두 번 나오면 뒤에 온 기관을 씁니다.

```ts
import { createDetector, defineInstitution, institutions, shinhan } from "korean-account";

const renamed = defineInstitution({ ...shinhan, nameKo: "신한" });

const detector = createDetector([...institutions, renamed]);
detector.detectBest("110-123-456789")?.institution.nameKo; // => "신한"
```

탐지기를 만들 때 모든 형식을 미리 풀어 두므로, 컴포넌트 안이 아니라 모듈 최상단에서 한 번만 만드세요.

#### 파라미터

- `institutions` (`readonly TInstitution[]`): 찾을 기관입니다. 내장 기관이나 [`defineInstitution`](../define/define-institution.md)으로 만든 기관을 넣습니다.

#### 반환 값

(`Detector<TInstitution>`): 세 가지를 가진 객체입니다.

- `detect(input, options)`: 넘긴 기관만 찾는 [`detect`](./detect.md)입니다.
- `detectBest(input, options)`: 넘긴 기관만 찾는 [`detectBest`](./detect-best.md)입니다.
- `institutions`: 등록된 기관 목록입니다.

#### 에러

정의가 잘못된 기관이 있으면 `TypeError`를 던집니다. 과목 코드의 길이가 템플릿의 `S` 수와 다르거나, 조건이 템플릿 밖을 가리키거나, `userBaseMillions`가 0 이상의 유한한 수가 아닌 경우입니다.
