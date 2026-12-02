---
"korean-account": patch
---

개발 의존성의 보안 패치를 적용했습니다. `cross-spawn` 7.0.6은 Windows에서 배치 파일을 실행할 때 명령 주입이 가능한 취약점(GHSA-ghv9-86vm-4v8m, critical)이 있어 7.1.2로 올렸습니다. 나머지 devDependencies(`oxlint`, `oxfmt`, `vite`, `@changesets/cli`, `@types/node`)와 pnpm 12.25.1도 최신으로 맞췄습니다.

배포되는 코드·타입·런타임 동작은 바뀌지 않습니다. 개발 도구 쪽 변경입니다.
