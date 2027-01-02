# toDetectionPayload

탐지 결과를 JSON으로 보낼 수 있는 객체로 바꿉니다.

```typescript
function toDetectionPayload<TInstitution extends Institution>(
  result: DetectionResult<TInstitution>,
): DetectionPayload<TInstitution["id"]>;
```

## 사용법

### `toDetectionPayload(result)`

기관 전체 대신 기관 ID만 남기고 나머지 필드는 그대로 둡니다. 탐지 결과를 서버로 보내거나 저장할 때 씁니다. 받는 쪽에서는 [검증 어댑터](../../validation.md)의 `detectionSchema`로 확인합니다.

```ts
import { detectBest, toDetectionPayload } from "korean-account";

const best = detectBest("3333-12-3456789");
const payload = best && toDetectionPayload(best);

payload?.institutionId; // => "kakao"
payload?.subject; // => { code: "3333", category: "ordinary", label: "입출금통장" }
payload?.confidence; // => "high"
```

#### 파라미터

- `result` (`DetectionResult`): `detect`나 `detectBest`의 결과입니다.

#### 반환 값

(`DetectionPayload`): `institution` 대신 `institutionId`를 가진 새 객체입니다.
