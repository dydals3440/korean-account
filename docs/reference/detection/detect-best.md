# detectBest

[`detect`](./detect.md)의 첫 결과만 가져옵니다.

```typescript
function detectBest(input: string, options?: DetectBestOptions): DetectionResult | null;
```

## 사용법

### `detectBest(input, options)`

기관 하나만 필요할 때 씁니다. `confidence`가 `"high"`일 때만 미리 선택하고, 아니면 사용자가 고르게 하세요.

```ts
import { detectBest } from "korean-account";

const best = detectBest("301-0123-4567-11");
best?.institution.nameKo; // => "NH농협은행"
best?.subject?.label; // => "보통예금"
best?.confidence; // => "high"

detectBest("351-0123-4567-13")?.institution.nameKo; // => "지역농축협"
detectBest("계좌번호"); // => null
```

#### 파라미터

- `input` (`string`): 입력하거나 붙여 넣은 계좌번호입니다.
- `options` (`DetectBestOptions`, 선택): [`detect`의 옵션](./detect.md#파라미터)에서 `limit`을 뺀 것입니다.

#### 반환 값

(`DetectionResult | null`): 가장 앞선 후보입니다. 맞는 형식이 없으면 `null`입니다.
