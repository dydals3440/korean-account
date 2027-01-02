# 문서

처음이라면 [README](../README.md)의 사용법부터 읽어 보세요.

## 가이드

| 문서                                       | 언제 읽나                                        |
| ------------------------------------------ | ------------------------------------------------ |
| [활용 예제](./recipes.md)                  | 은행 선택 화면, 폼, 자동이체, 서버에 붙일 때     |
| [검증 어댑터](./validation.md)             | 계좌번호 형식이나 탐지 결과를 스키마로 확인할 때 |
| [기관 추가하고 바꾸기](./customization.md) | 내장 기관에 없는 번호 체계를 더하거나 고칠 때    |
| [동작 원리](./how-it-works.md)             | 순위와 신뢰도가 왜 그렇게 나오는지 궁금할 때     |
| [1.0으로 옮기기](./migration.md)           | 0.6에서 올릴 때                                  |

## 레퍼런스

### 탐지

| 함수                                                                  | 하는 일                                |
| --------------------------------------------------------------------- | -------------------------------------- |
| [`detect`](./reference/detection/detect.md)                           | 가능성이 큰 순서로 기관을 찾습니다     |
| [`detectBest`](./reference/detection/detect-best.md)                  | 가장 앞선 기관 하나를 찾습니다         |
| [`createDetector`](./reference/detection/create-detector.md)          | 고른 기관만 아는 탐지기를 만듭니다     |
| [`toDetectionPayload`](./reference/detection/to-detection-payload.md) | 결과를 JSON으로 보낼 모양으로 바꿉니다 |

### 기관

| 이름                                                            | 하는 일                               |
| --------------------------------------------------------------- | ------------------------------------- |
| [`getInstitution`](./reference/registry/get-institution.md)     | ID나 기관 코드로 기관을 찾습니다      |
| [`institutions`](./reference/registry/institutions.md)          | 내장 기관 목록입니다                  |
| [`defineInstitution`](./reference/define/define-institution.md) | 기관을 직접 정의합니다                |
| [`cmsServices`](./reference/define/cms-services.md)             | 형식이 지원하는 CMS 서비스를 적습니다 |

### 계좌번호

| 함수                                                           | 하는 일                           |
| -------------------------------------------------------------- | --------------------------------- |
| [`normalizeAccount`](./reference/account/normalize-account.md) | 숫자만 남깁니다                   |
| [`formatAccount`](./reference/account/format-account.md)       | 템플릿 모양대로 하이픈을 넣습니다 |

### 그 밖에

- [타입](./reference/types.md)
- [상수와 이름표](./reference/constants.md)

## 데이터

- [지원 기관](./institutions.md): 기관 56곳의 코드와 번호 체계
- [데이터 출처](./data-source.md): 금융결제원 원문을 옮긴 방법과 원문과 다른 점
