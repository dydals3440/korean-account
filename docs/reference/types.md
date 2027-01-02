# 타입

함수의 입력과 결과에 쓰는 타입입니다. 편집기에서 타입에 마우스를 올리면 필드별 설명을 볼 수 있습니다.

## 결과

| 타입                            | 설명                                                                                              |
| ------------------------------- | ------------------------------------------------------------------------------------------------- |
| `DetectionResult<TInstitution>` | [`detect`](./detection/detect.md#반환-값)의 결과 하나                                             |
| `DetectionPayload<TId>`         | [`toDetectionPayload`](./detection/to-detection-payload.md)의 결과. `institution` 대신 ID만 있음  |
| `Detection`                     | 위 두 타입이 함께 가진 필드                                                                       |
| `Subject`                       | 번호에서 찾은 과목. `code`, `category`, `label`                                                   |
| `Confidence`                    | `"high"`, `"medium"`, `"low"`. 기준은 [동작 원리](../how-it-works.md#신뢰도)에 있음               |
| `CmsServices`                   | 서비스 네 가지의 지원 여부. `virtualAccount`, `directDebit`, `directCredit`, `additionalServices` |

## 옵션과 탐지기

| 타입                     | 설명                                                               |
| ------------------------ | ------------------------------------------------------------------ |
| `DetectOptions<TId>`     | [`detect`의 옵션](./detection/detect.md#파라미터)                  |
| `DetectBestOptions<TId>` | `DetectOptions`에서 `limit`을 뺀 것                                |
| `Detector<TInstitution>` | [`createDetector`](./detection/create-detector.md)가 만드는 탐지기 |

## 기관

| 타입                    | 설명                                                                           |
| ----------------------- | ------------------------------------------------------------------------------ |
| `Institution`           | 기관 하나. 필드는 [`defineInstitution`](./define/define-institution.md)에 있음 |
| `RegisteredInstitution` | 내장 기관 전체의 유니온                                                        |
| `InstitutionId`         | 내장 기관 ID의 유니온. 예: `"kb"`                                              |
| `InstitutionCode`       | 내장 기관 대표코드의 유니온. 예: `"004"`                                       |
| `InstitutionCategory`   | `"bank"`, `"non-bank"`, `"securities"`, `"clearing"`                           |
| `InstitutionIdInput`    | 아는 ID를 제안하면서 다른 문자열도 받는 파라미터 타입                          |

은행 ID만 필요하면 목록에서 타입을 꺼냅니다.

```ts
import type { banks } from "korean-account";

type BankId = (typeof banks)[number]["id"];
```

## 계좌번호 형식

| 타입              | 설명                                                                                   |
| ----------------- | -------------------------------------------------------------------------------------- |
| `AccountPattern`  | 형식 하나. 쓰는 방법은 [기관 추가하고 바꾸기](../customization.md#형식-쓰는-법)에 있음 |
| `SubjectGroup`    | 같은 분류의 과목 코드 묶음                                                             |
| `DigitCondition`  | 과목 코드 말고 값이 정해진 자리                                                        |
| `AccountKind`     | 계좌 종류. 값은 [상수와 이름표](./constants.md#accountkindlabels)에 있음               |
| `SubjectCategory` | 과목 분류                                                                              |
| `CmsService`      | 서비스 이름 하나                                                                       |
