# 저장소 운영 기준

## 언어

이 저장소는 한국 금융기관과 한국어 CMS 자료를 다루므로 이슈·PR·changeset·릴리스 설명은 한국어를 기본으로 합니다. 기술 이름·API·명령은 원문을 유지합니다. 영어 기여도 환영하며 번역을 기여 조건으로 요구하지 않습니다. 영어 개요는 `README.en.md`에서 유지합니다. 소스의 JSDoc·주석은 영어로 씁니다.

Dependabot·Changesets가 관리하는 생성 본문은 자동화 원문을 유지합니다. 과거 기록을 정리할 때는 한국어 요약을 앞에 두고 당시의 상세 원문·버전·검증 결과를 보존합니다. 과거에 실행하지 않은 검사를 새로 통과했다고 쓰지 않습니다.

## 제목과 본문

이슈·PR·커밋의 제목은 `type(scope): 구체적인 문제 또는 변경`을 사용합니다. scope는 필요할 때만 넣고 `core`, `registry`, `adapters`, `types`, `build`, `ci`, `deps`, `docs`, `release`, `repo`를 권장합니다. 비호환 변경은 `!`로 표시합니다.

- `fix(adapters): ArkType CommonJS 타입 해석 오류 수정`
- `feat(registry): CMS 근거에 따라 기관 패턴 추가`
- `docs: 확장 API 사용 예제 보완`
- `chore(repo): 이슈·PR 운영 기준 정리`
- `chore(release): X.Y.Z 릴리스 준비`

본문 순서는 **요약 → 변경 및 영향 → 검증 → 관련 항목**입니다. 이슈의 검증에는 재현 방법·완료 조건, PR의 검증에는 실행한 명령·실제 결과를 씁니다. 문서만 고칠 때는 테스트 파일이나 changeset을 요구하지 않습니다.

완료하는 이슈에는 `Closes #번호`, 일부 작업에는 `Refs #번호`, 대체 PR에는 `Supersedes #번호`를 사용합니다. 닫힌 PR을 머지된 것으로 쓰거나, 버전 PR이 머지됐다는 이유만으로 npm 게시를 완료 처리하지 않습니다.

## 라벨

[labels.json](./labels.json)이 이름·색상·설명의 기준입니다.

| 구분                    | 규칙                                                                                            |
| ----------------------- | ----------------------------------------------------------------------------------------------- |
| `type:`                 | 목적을 정확히 1개 선택: bug / feature / docs / maintenance / refactor / test / release          |
| `area:`                 | 실제 영향 영역을 복수 선택: core / registry / adapters / types / build / ci / docs / repository |
| `flag: dependencies`    | npm 의존성 또는 Actions 버전 변경                                                               |
| `flag: breaking-change` | 공개 API·지원 런타임·관측 결과의 비호환 변경                                                    |

진행 상태·작성자·버전은 라벨에 중복 저장하지 않습니다. 상태는 이슈/PR 및 Projects, 작성자는 GitHub author, 버전은 Git 태그·Release를 사용합니다. 쓰이지 않는 분류를 미리 늘리지 않습니다.

Metadata workflow(`.github/workflows/labeler.yml`)는 제목에서 type과 비호환 표시(`!`)를 분류하고, PR이 바꾼 파일에서 area를 [labeler.yml](./labeler.yml) 기준으로 동기화합니다. Dependabot·deps scope·lockfile 변경에는 의존성 표시를 추가합니다. 수동 의존성 표시를 자동 제거하지 않으므로 철회된 업데이트는 리뷰에서 해제합니다. 이슈의 area는 트리아지 때 지정합니다. PR은 `PR Title`이 끝나면 `workflow_run`으로 기본 브랜치의 정의를 실행합니다. API에서 저장소·브랜치·커밋이 일치하는 열린 PR을 확인하며 PR 코드·캐시·아티팩트를 가져오지 않습니다. 충돌 등으로 제목 검사가 실행되지 않으면 Actions에서 Metadata를 main 기준으로 수동 실행하고 열린 PR 번호를 입력합니다. GitHub의 Generate release notes는 [release.yml](./release.yml)의 라벨 분류를 씁니다.

`.github/**`를 바꾸는 PR은 Workflow security workflow(`.github/workflows/workflow-security.yml`)가 zizmor로 검사합니다. 의도된 예외(라벨 전용 `workflow_run`, peer 매트릭스의 lockfile 밖 설치, 게시용 npm 설치)는 해당 줄의 `# zizmor: ignore[...]`와 사유 주석으로만 허용합니다.

라벨 개편 순서: 기준 파일·템플릿·자동화 수정 → 새 라벨 생성 → 기존 이슈/PR 이관 → 이전 라벨의 사용·설정 참조가 0인지 확인 → 이전 라벨 삭제. 기존 이력의 백업을 먼저 보관합니다.

## 쌓인 PR

큰 변경은 `gh stack`으로 쌓은 PR로 받습니다. 절차는 [기여 안내](../CONTRIBUTING.md#쌓인-prstacked-pr)에 있습니다.

- CI는 base 브랜치와 관계없이 모든 PR에서 실행되므로 각 층이 자기 base 기준으로 검증됩니다. 제목 검사와 Metadata 라벨도 PR마다 따로 적용됩니다.
- 아래 층부터 squash merge합니다. `gh stack merge --squash --yes`로 머지 방식을 항상 명시합니다(생략하면 마지막에 쓴 방식을 재사용합니다). `gh pr merge`는 쌓인 PR에 쓰지 않습니다.
- 스택 머지는 원자적이지 않습니다. 중간에 멈추면 아래 PR만 머지되고 위 PR은 열린 채로 남을 수 있고, merge queue를 쓰면 여러 묶음으로 나뉘어 처리될 수 있습니다. 재시도하기 전에 `gh stack view --json`으로 어떤 PR까지 머지됐는지 확인합니다.
- 스택의 모든 PR은 main의 규칙(ruleset)으로 평가되고, 스택 머지에서는 규칙을 우회할 수 없습니다. 혼자 충족할 수 없는 규칙(승인 수, CODEOWNERS 승인, 리뷰 스레드 해결 필수)을 main에 두지 않습니다.
- 층마다 changeset을 둘 수 있습니다. main에 들어오면 Changesets 버전 PR이 모두 모읍니다.
- 머지 후에는 `gh stack sync --prune`으로 남은 층을 main 위로 다시 쌓습니다.

## 작성자·담당자·검토자

- **Author**는 GitHub의 실제 작성자를 유지합니다. 봇 PR을 사람의 기여로 바꾸거나 과거 커밋의 author를 재작성하지 않습니다.
- **Assignee**는 실제로 작업을 맡은 사람만 지정합니다. 신고자나 메인테이너를 모든 이슈에 자동 배정하지 않습니다.
- **Reviewer/CODEOWNERS**는 검토 책임자입니다. 본인 PR에 self-review를 요구하지 않습니다. 현재 코드 소유자는 `@dydals3440`입니다.
- 기여자 표시는 GitHub의 PR·커밋·릴리스 기여 기록을 기준으로 합니다. 단순 편집으로 공동 작성자 크레딧을 추가하지 않습니다.

## Projects

이 저장소는 [korean-account Project](https://github.com/users/dydals3440/projects/1) 하나로 관리합니다. 저장소와 연결된 공개 보드이며 다른 저장소의 Project는 정리 대상이 아닙니다.

필드는 기본 Title·Assignees·Labels·Repository·Linked pull requests와 Status만 우선 사용합니다. Status는 GitHub 기본값인 `Todo` → `In Progress` → `Done`입니다. 표는 전체 작업, 보드는 Status별 진행 상황을 보여 줍니다. PR의 검토 상태는 GitHub 리뷰 상태를 그대로 활용합니다. 우선순위·기한·반복 주기는 실제 관리 필요가 있을 때만 추가합니다.

신규 이슈·PR은 트리아지할 때 이 보드에 추가하고, 완료 시 Done으로 이동합니다. 현재 자동 추가·상태 변경 workflow는 사용하지 않습니다. 추후 자동화를 켤 때는 이 저장소만 포함하는 필터를 지정합니다. 닫혔지만 반영하지 않은 요청은 종료 사유를 남깁니다. 지난 완료 항목은 이력을 유지한 채 보드에서 보관할 수 있습니다. 중복 보드는 항목·뷰·자동화를 기준 보드로 이관하고 검증한 뒤 정리합니다. 권한 없이 Project를 정리했다고 기록하지 않습니다.

## 버전·태그·릴리스

Git 태그는 `vX.Y.Z`, GitHub Release 제목도 `vX.Y.Z`로 통일합니다. Changesets가 버전과 릴리스 노트를 관리하고, 사람이 작성하는 changeset 본문은 한국어로 씁니다. 0.x에서 비호환 변경은 다음 minor로, 1.0 이후에는 major로 분리하며 변경 규모를 라벨만으로 결정하지 않습니다.

[Release workflow](./workflows/release.yml)는 main에 push될 때 네 job으로 실행됩니다. CI에서도 모의 게시 계획으로 같은 pack·다운로드·설치 경로를 검사합니다. CI와 릴리스는 `pnpm permissions check`에서 검토하지 않은 의존성 권한 요청이 나오거나 `pnpm audit`에서 개발 의존성을 포함해 low 이상 취약점이 나오면 중단합니다. 게시 권한은 사람이 승인해야 하는 `npm` environment 안에만 있습니다.

| job           | 실행 조건                      | 권한                                                      | 하는 일                                                                                                                                                                                           |
| ------------- | ------------------------------ | --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `verify`      | `select-mode` 성공             | `contents: read`만, 자격 증명 저장 안 함                  | `pnpm check`, `test:coverage`, `build`, `check:dist`, `check:consumer`. 게시 모드에서는 Changesets로 패키징하고 아티팩트의 SHA-256, 게시 계획, 파일 목록을 확인한 뒤 해당 파일로 소비자 검사 실행 |
| `select-mode` | main                           | `contents: read`                                          | 대기 중인 changeset이 있으면 `version`, `package.json` 버전이 npm에 없으면 `publish`, 둘 다 아니면 `none`                                                                                         |
| `version`     | `verify` 성공 + mode `version` | `contents`·`pull-requests` 쓰기                           | `chore(release): 패키지 버전 갱신` PR을 만들거나 갱신. 게시하지 않음                                                                                                                              |
| `publish`     | `verify` 성공 + mode `publish` | `environment: npm`(승인 필요), `contents`·`id-token` 쓰기 | 승인 후 검증한 아티팩트 ID로 게시하고, 태그 `vX.Y.Z`와 GitHub Release를 API로 만듦                                                                                                                |

**릴리스 절차**

1. 기능 PR이 main에 들어가면 `version` job이 버전 PR을 만듭니다. 봇(`GITHUB_TOKEN`)이 연 PR에는 CI가 돌지 않으므로 `gh pr close <번호> && gh pr reopen <번호>`로 다시 열어 CI를 돌린 뒤 squash merge합니다.
2. 버전 PR이 머지되면 `select-mode`가 `publish`를 고르고 `publish` job이 승인을 기다립니다. Verify 로그에서 게시 대상(`korean-account@X.Y.Z`)과 SHA-256을 확인한 뒤 Actions 화면이나 `gh api`로 승인합니다. 대기 중에도 다른 main push는 막히지 않습니다(job 단위 concurrency).
3. npm은 새 버전을 악성코드 검사가 끝난 뒤에 공개합니다. 보통 5분, 바쁠 때는 15분 넘게 걸리고 그동안은 404로 보입니다([npm 공지](https://github.blog/changelog/2026-07-28-npm-publish-time-malware-scanning-and-dual-use-metadata/)). 검사 결과에 따라 보류되거나 차단될 수도 있습니다. 다시 게시하지 말고 기다립니다. 공개 전에 main에 push하면 `select-mode`가 게시되지 않은 버전으로 보고 `publish`를 또 고르므로, 그동안은 PR을 머지하지 않습니다.
4. npm `latest`, provenance(attestations), 실제 설치, 태그, GitHub Release를 확인한 뒤 완료로 기록합니다.

- 게시는 npm Trusted Publishing(OIDC)과 provenance를 씁니다. npm의 `korean-account`에 GitHub `dydals3440/korean-account`와 workflow `release.yml`이 연결되어 있어 `NPM_TOKEN`이 필요 없습니다. workflow 파일 이름을 바꾸면 npm 설정도 함께 바꿉니다. npm의 trusted publisher에 environment `npm`을 지정하면 승인 없이는 게시할 수 없게 됩니다(이 workflow가 main에 들어간 뒤 지정).
- 릴리스 도구는 `.nvmrc`의 Node, `packageManager`의 pnpm, npm 12.2.3입니다. 소스에서 직접 게시할 때는 `prepublishOnly`가 빌드와 배포물 검사를 실행합니다. 자동 게시는 검증한 tarball을 `pack-dir-artifact-id`로 전달합니다. `script`를 추가하면 이 경로를 우회하므로 지정하지 않습니다.
- 승인 시 main이 변경됐거나 같은 버전이 이미 게시됐으면 중단합니다. 아티팩트가 만료되거나 누락된 경우 최신 main에서 전체 워크플로를 다시 실행해 검증부터 진행합니다.
- `publish` job은 취소하지 않습니다(부분 게시는 되돌릴 수 없음). 실패하면 원인을 고친 뒤 main에서 workflow를 수동 실행(`workflow_dispatch`)합니다. 재시도 전 npm에 같은 버전이 이미 있는지 확인하고, 게시된 버전은 덮어쓰지 않습니다.
- npm 게시는 성공했는데 태그나 Release 생성만 실패하면, 재실행해도 `select-mode`가 `none`을 고르므로 다시 시도하지 않습니다. `gh release create vX.Y.Z --target <커밋 SHA> --notes-file <CHANGELOG 발췌>`로 직접 만듭니다.

**저장소 규칙(ruleset)**

- `main 보호`(활성): 삭제·force push 금지, 선형 이력, PR 필수(승인 0, squash·rebase만). 관리자 우회는 PR 머지에서만 가능합니다.
- `릴리스 태그 보호`(활성): `refs/tags/v*`의 삭제·이동 금지. 생성은 허용해 `publish` job이 태그를 만들 수 있습니다.
- `main 필수 검사`: `CI result` 체크를 요구합니다. 현재 활성 상태이며 쌓인 PR도 각 층에서 이 검사를 통과해야 합니다.

- 게시된 태그는 삭제·이동·재사용하지 않습니다. npm `latest`, 실제 설치, provenance, GitHub Release까지 확인한 뒤 완료로 기록하고, 소비자 영향·마이그레이션·관련 PR을 남깁니다. 버전 PR이 머지됐다는 이유만으로 게시를 완료 처리하지 않습니다.
