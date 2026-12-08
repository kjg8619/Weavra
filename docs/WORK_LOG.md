# Weavra 작업 기록

## 현재 진행 요약

- 2026-12-09 KST 최신 Pi/T3Code 재구성 2단계: Runtime(Pi v1.8.0)과 App(T3Code v0.1.14) 이관을 로컬 커밋했다(`6f553bba3`, `4014072d5`, `6e6b0c072`, `5b68bd52b`). 파일럿 1~3절은 격리된 홈에서 통과했고, 브라우저 페어링 이후의 통제 작업과 실제 모델 수용(5절)은 수행하지 않았다. push/PR/merge는 없다. 아래 2026-12-08 항목들은 이 시점 이전의 중간 기록이다.

- App 이관 후속 검증: 웹 작업 UI에 미리보기 교체, 변경 경로 검토 후 로컬 기준 커밋, 승인·취소, 저장된 작업 리비전 구독을 복구했다. 연결된 worktree의 그래프는 저장된 작업과 현재 체크아웃을 서버에서 대조한 뒤 읽는다. 이 체크포인트에서 타입 검사·린트·포맷·빌드, 웹 단위 3,423건, Weavra Chromium 17건, 루트 제품 독립성 5건을 통과했다. Knip은 pristine 192건 대비 213건으로 실패했고, client-runtime의 snooze 실패 1건은 pristine에서도 확인했다. 마지막 전체 서버 실행과 실제 Runtime 확인·복구·프로세스 재시작 검증은 이 기록 시점에 완료하지 않았다.

- 2026-12-08 App 이관 후속 점검: 웹·모바일에 읽기 전용 분석, 실행 미리보기 준비, 명시적 실행 확인을 연결했다. 웹 설정에서 YAML 초안 검토·저장과 저장된 검사 1회 시험을 복구했다. 서버의 확인·영수증 조회·복구·실행 제어는 집중 테스트를 통과했지만 실제 Runtime 확인 및 프로세스 재시작은 검증하지 않았다. 변경 전후의 소스를 섞어 읽은 서버 실행은 최종 결과에서 제외하고 별도로 기록했다. 안정된 코디네이터 체크포인트는 통과 6,129건, 실패 5건, 건너뜀 17건이며 실패 이름은 pristine과 일치한다. Knip에는 이관 코드의 미사용 항목도 남았다. 변경은 미커밋이며 `runtime/pi`는 수정하지 않았다. 상세 결과는 `docs/migration/REBASE_LATEST_PORT.md`에 기록했다.

- 2026-12-08 이관 중간 점검: T3Code v0.1.14 기반 App에서 작업 생성·미확정 작업 중단·실행 없는 후속 메시지를 웹과 모바일에 연결했다. SQLite 회귀 테스트는 Runtime 응답을 모의해 작업 생성과 동일 요청 재생을 확인했다. App 타입 검사(44/44), lint, 포맷, 빌드(10/10)는 통과했다. Knip에는 이관 코드의 미사용 항목이 남아 있고, 전체 서버 검사에서 pristine으로 재현한 5건과 별도로 VCS 상태 갱신 타임아웃 1건이 발생했다. 통제 분석·초안 준비 및 실제 Runtime 연동 검증은 완료되지 않았다. 상세 결과는 `docs/migration/REBASE_LATEST_PORT.md`에 기록했다. 변경은 커밋하지 않았으며 `runtime/pi`는 수정하지 않았다.

- 2026-10-16 KST 새 후속: 소유자의 실제 `INTERNAL_ERROR`와 자동 설정 요청에 따라 비 Git 최초 조회를 수정하고, 밸런스 기본의 속도/밸런스/품질 프리셋과 명시적 준비를 연결했다. 현재 실제 App 전체 통합 17 groups/32 attempts/32 cleanup 및 전체 게임 복사본 준비가 통과했다. 독립 검토와 설치형 사용자 화면 확인은 아직 진행 중이다. 기존 첫 사용 8개 완료 이력과 이번 후속을 구분한다.

- 2026-10-16 KST 후속: 첫 사용 8개 개선은 구현·독립 승인 후 `~/Applications/Weavra.app`에 설치했다. 실제 Runtime 공개 dist도 오프라인 재빌드 후 검증했다. 소유자 잠금 해제 확인 후 기존 대화와 한국어 설정 폼을 실제 설치 앱에서 읽기 전용으로 확인하고 닫았다. 설치/백업 해시와 원본 게임 clean 상태를 재확인했으며 제품 commit/stage/push/merge는 없다.

- 2026-10-15 19:08 KST: 첫 사용 8개 개선은 진행 중이다. 현재 계정·설정 focused 검증과 실제 브라우저 첫 설정/초기화/재편집은 통과했고, 결과 자동 갱신·입력창 배치·일반 한국어화·단순화는 별도 quick DAG로 구현 중이다. 제품 전체 완료·패키지·설치 수락은 아직 아니다.

- 2026-10-15 추가: 소유자 승인에 따라 루트 `.ai/` 전체를 기존 clean 검사에서 제외하고, controlled-task 카드에 규칙 기반 YAML 초안·명시적 검토 저장·doctor 결과를 연결했다. 현재 Runtime 집중 214개/App 집중 180개, 실제 설정 UI와 dirty-state 통합 검증 결과 및 설치형 미검증 범위는 아래 최신 기록을 따른다.
- 2026-10-15 추가: `.ai/config.yaml` 없는 프로젝트의 통제 작업 생성 거부를 `PROJECT_NOT_CONFIGURED`로 구분했다. 설정 경로·기존 초기화 문서·Project Settings 안내를 표시하며, 아래 현재 집중 검사 결과와 설치형 앱 미검증 한계를 따른다.
- 2026-09-27 추가: 실제 업무 설정 중 확인된 대형 저장소 증거 수집 한도를 명시적 `bounded-monorepo` 프로필과 동일 수집기를 사용하는 doctor로 보완했다. strict 편집 모드의 실제 codex-lb 작업은 검사·독립 리뷰를 거쳐 COMPLETED였으며 아래 현재 검증 기록을 따른다.
- 갱신: 2026-09-26, Asia/Seoul (UTC+09:00). 저장소 통합 baseline과 Product Independence Phase 1은 완료된 역사적 결과로 보존한다.
- 로컬 팀 파일럿 기반을 `feat/company-pilot`에서 구현했다: 프로젝트 초기화·읽기 전용 진단, 시작 실패 안내, 기존 증거 영역으로의 이동, 팀 운영 안내. 현재 검증과 회사 환경의 미검증 조건은 아래 2026-09-26 기록을 따른다.
- 로드맵 #23(Phase A–D: V0.6D Project Facts, V0.7A Capability Broker, V0.7B COMPLEX 순차, V0.8A 병렬 에이전트)과 별도 backlog #5를 모두 닫았다.
- 로드맵 #59도 모두 닫았다.
  - Phase E — V0.8B Planner 초안 제안(#51–#54):
    - 도구 없는 Planner 세션이 COMPLEX 계획 초안을 후보 데이터로만 제안한다.
    - 초안은 prepare 파이프라인으로 미리 검증한다.
    - 사람이 편집기에 불러와 prepare → confirm을 해야 실행된다.
  - Phase F — V0.8C 명시적 재실행(#55–#58):
    - 결정적·읽기 전용 `workflow.derive`가 종료된 COMPLEX Run에서 재실행 초안을 만든다.
    - 완료된 작업은 검증 작업이 되어 새로 검증된다.
    - 남은 변경은 사용자가 처리한다.
    - 재개·재시도·증거 재사용은 없다.
- CI cross-boundary job은 실제 Runtime ↔ 운영 App 경계 corpus 네 개를 매번 실행한다. COMPLEX 14, PARALLEL 9, PLANNER 13, RERUN 5개 시나리오이며 모두 falseCompletion 0이다.
- 실제 모델(commandcode deepseek-v4.1-flash)과 실제 App UI로 COMPLEX·병렬·Planner·재실행 흐름을 각각 COMPLETED까지 확인했다.
- #65 구현 완료: Planner Planning Context에 제한된 `checks[].exercises` 대상 경로를 제공한다.
- 알려진 후속 과제(미착수):
  - App의 모델 의도 표시·선택. wire 변경이 필요하다.
  - RESEARCH 읽기 전용 워크플로.
  - Planner로 미완료 작업을 재계획하기(V0.8B와 V0.8C의 결합).
  - #5 후보 2 Jev 웹 문구 검토. 전송 정책·키 보관·비용을 먼저 정해야 한다.
  - 실제 브라우저 capture 재사용 거부(C37) 실측.
  - 고아 복구의 남은 한계: lock 없는 활성 Run, PID만 보는 사망 증명.
  - P14에서 소유 Host를 강제 종료한 뒤 새 Host snapshot이 `STATE_UNAVAILABLE`로 실패한 CI 전용 문제(PR #50에서 2회). 이후 재발하지 않았고, corpus 관찰자에 진단을 추가해 두었다.
  - App device script가 stop 모드에서도 `xcrun simctl help`를 실행한다.
- 원본 Pi/T3Code 저장소는 수정하지 않는다. 아래 기록은 날짜별 append-only이며, 현재 실행 결과와 이전 저장소의 역사적 결과를 구분한다.

## 2026-09-21 KST — 독립 저장소 및 원본 스냅샷 import 완료

- 목적: 최종 split-repository baseline을 각각 별도 commit으로 보존하고 runtime/pi, app/t3code를 독립 build root로 배치.
- 원본: Pi `19184e387733dd3558dffff874c58a8e67748e40`, T3Code `f6ff0ae0f1ae0f54aee055c64b82dd8e2b9eebdf`.
- 생성 commit: 초기 정책 `36b1e78b0977cfb2a99867c42bfcbdf341670c73`, Pi import `89d917c312f52c028a3f7d5183ba602faef19dd1`, T3 import `8fdde3c574c7ad7919810c67d1ab86de0f18ddc6`.
- 변경 파일: 새 저장소 README.md, AGENTS.md, NOTICE.md, docs/migration/SPLIT_REPOSITORY_BASELINE.md 및 두 source manifest, runtime/pi, app/t3code.
- 검증: source/import `git ls-tree -r` 비교와 subtree object ID 일치. Pi 1,918개, T3 23,069개 항목의 경로·mode·blob·symlink 내용 보존. `node scripts/verify-imports.mjs` 재검증 PASS.
- 문제/해결: git archive가 batch 파일 newline을 변환한 최초 추출은 commit 전에 폐기했다. 원본 raw object와 index mode를 사용하여 정확한 tree로 import했다. source history를 parent로 연결하지 않았다.
- 역사적 결과: Pi exact CI 35556089694 success; T3 CI NOT RUN, 로컬 14 workspaces/1,270 files/17,284 PASS/58 skipped 및 lint 722 warnings/0 errors. 이번 작업 결과로 재해석하지 않는다.
- 남은 작업: 경로 호환성, root CI, 실제 stdio/browser 통합 검증, 최종 refs.

## 2026-09-21 13:05 KST — 경로 호환성 및 로컬 전체 검증 완료

- 목적: Git product root와 Pi/T3 source root, 실행 project root, package root 의미를 분리하고 기능/권한 변경 없이 nested layout을 검증.
- 변경 파일: runtime/pi/scripts/{create-source-archive.sh,diff-model-catalog.mjs,check-lockfile-commit.mjs,check-lockfile-commit.test.mjs}, company-runtime/src/provenance.ts, company-runtime/test/measurement-evidence.test.ts, coding-agent/test/suite/company-runtime-status.test.ts. T3 production source 변경 없음.
- root 추가: CI 세 job, 실행파일 환경 helper, import verifier, 격리 검증 runner, 실제 cross-boundary smoke, source archive regression, architecture/migration 문서, root ignore.
- 현재 실행: Pi `npm install --ignore-scripts`, `npm run hydrate:model-data`, `npm run build` PASS. `node scripts/validate.mjs pi`가 check/check:ci/shrinkwrap/install-lock/npm test/test.sh/launcher syntax/diff check 모두 PASS (432.09초). 각 test entrypoint에서 Vitest 553 files/6,582 PASS/894 skipped, scripts 18 PASS; TUI node:test도 성공. 두 test entrypoint는 중복 실행이므로 합산하지 않는다.
- 현재 실행: T3 frozen ignore-scripts install, 명시적 effect-tsgo patch/ensure:electron PASS. `node scripts/validate.mjs t3` 전체 14 workspaces/1,270 files/17,284 PASS/58 skipped. focused contracts17/server26/client28/web23 PASS. typecheck/lint/fmt/knip/build PASS (전체 494.14초), lint 722 warnings/0 errors. 기존 build의 optional x11/import.meta 등 경고는 숨기거나 수정하지 않았다.
- 현재 실행: `node --test scripts/consolidation-paths.test.mjs runtime/pi/scripts/check-lockfile-commit.test.mjs` 3 PASS. model catalog `--thinking openai` smoke PASS. 실제 launcher `--version` 0.85.1.
- 현재 실행: `node scripts/run-cross-boundary.mjs` PASS. 실제 Chromium 후보 CANDIDATE_ONLY, production T3 BridgeTransport hello/snapshot, ControlTransport browser prepare/invalidation/confirm, FitnessReader 실제 CLI 조회, workflow prepare/invalidation/confirm/cancel 및 canonical CANCELLED/writer 해제 확인. RegisteredVerifier 실제 fresh self-check/test 캡처 PASS, 이전 Ready 후보를 보존한 채 현재 문서를 Broken으로 바꾸면 FAIL. paid provider 호출 0, owned pending loopback 호출도 0 (취소가 provider 요청 전에 완료됨).
- 문제/해결: 최초 검증은 fd 미설치, macOS Unix socket 경로 길이, Git root를 CLI bundle root로 오인한 provenance, 파일 경로의 Weavra 문자열까지 금지한 테스트로 실패했다. fd 설치, canonical 짧은 private temp, source root 수정, 무관한 substring assertion 제거 후 전체 재실행 PASS. 첫 실행의 concurrent session 테스트 일회성 실패도 전체 재실행 두 entrypoint에서 재발하지 않았다. 테스트 timeout/skip/권한은 완화하지 않았다.
- smoke fixture 문제: 잘못된 CLI selector 옵션/fitness projectId/분류 불가 goal을 실제 contract에 맞게 수정했다. Chromium의 자동 favicon 추가 요청은 runtime이 정상 거부했다. fixture에 data URL favicon을 선언한 후 runtime 수정 없이 실제 관찰 PASS.
- 원본 보존 검증: 사전 snapshot과 원본 local refs/status, remote `ls-remote --refs`가 모두 동일. 원본 저장소 worklog/branch/tag/workflow/archive 상태를 변경하지 않음.
- 한계: 로컬 성공은 원격 CI 성공이 아니다. 새 root CI run과 정확한 final SHA 검증 전 main/devlop/tag를 확정하지 않는다. 개인 browser/auth 세션 및 유료 inference는 검증하지 않았다.
- commit 상태: import commit 완료. 호환성/문서/CI commit 및 push 준비 중.
- 다음 단계: root CI 실행 및 실패 원인 해결, 원격 검증 완료 후 main/devlop/provenance annotated tag 생성, 최종 clean/ref identity 기록.

## 2026-09-21 13:15 KST — 원격 smoke의 revision 경합 수정

- 상태: 첫 root CI `35559913155`, commit `d58653e07c68ad338122f4650fbefbbc3723bcac`의 cross-boundary job 실패. 다른 job은 이 기록 시점 실행 중이며 성공으로 기록하지 않는다.
- 원인: 초기 RUNNING snapshot 직후 Runtime이 startup state를 추가 저장했다. smoke가 서로 다른 시점의 project/state revision을 사용하여 workflow.cancel을 보내자 Runtime이 `STALE_PROJECT`로 정상 거부했다.
- 변경 파일: scripts/cross-boundary-smoke.mjs, 이 worklog 및 consolidation evidence. Runtime/T3 production 코드, stale revision 검사, timeout/skip 정책은 변경하지 않았다.
- 해결: fixture의 실제 owned loopback model 요청 도착을 기다려 startup 완료를 동기화한 뒤 하나의 canonical snapshot에서 모든 cancellation revision을 가져온다. mutation 재시도나 오류 무시는 추가하지 않았다.
- 검증: 실제 `node scripts/run-cross-boundary.mjs` 재실행 PASS (4.94초). 이번에는 owned pending loopback 요청 1개가 실제 도착했고 canonical CANCELLED/writer 해제 및 fresh browser PASS/PASS/FAIL을 확인했다. paid provider 요청은 0.
- commit 상태: 호환성 `0fb6921cb3b2fd944b988755077857b3c79de907`, root integration `d58653e07c68ad338122f4650fbefbbc3723bcac` push 완료. 이번 fixture 보정 commit 준비 중.
- 남은 작업: 보정된 exact SHA의 전체 root CI PASS 및 최종 main/devlop/tag 확정. 아직 CLOSED가 아니다.

## 2026-09-21 14:01 KST — corrected exact root CI 및 증거 문서 확정

- 목적: 로컬 성공에 의존하지 않고 새 독립 저장소의 정확한 commit을 세 CI 경계로 검증하고 결과를 보존.
- 현재 실행: `gh run view 35561216496 --repo kjg8619/Weavra`에서 SHA `3b22c41ee3d94af38d86b9b8e862105c57a0316f`, conclusion success 확인. runtime/pi `106215141718`, app/t3code `106215141632`, cross-boundary `106215141757` 모두 success. 세 job의 tracked-source unchanged gate도 성공.
- 이전 실패 결과 확정: `35559913155`는 runtime/pi·app/t3code success, cross-boundary failure였다. 실패를 재분류하거나 숨기지 않는다.
- 추가 로컬 검증: root smoke 보정 후 Pi `npm run check` PASS, 1,473 files checked/수정 없음. 소유한 임시 browser diagnostic, workflow check script, source archive reproduction 파일을 제거했다.
- 변경 파일: docs/WORK_LOG.md, docs/migration/REPOSITORY_CONSOLIDATION.md만. production 코드/lockfile/protocol/authority 변경 없음.
- branch 상태: 로컬 main/devlop을 검증된 `3b22c41ee3d94af38d86b9b8e862105c57a0316f`에서 생성. 원본 Pi/T3Code의 refs에는 손대지 않았다.
- commit 상태: 구현 및 smoke 보정 commit push 완료. 이 기록은 evidence-only successor로 commit한다. successor의 exact CI 성공 없이 main/devlop의 최종 원격 publication을 하지 않는다.
- 최종 publication 기록: `weavra-consolidation-baseline-2026-09-21` annotated tag에 final SHA, final CI run, 원본/import SHA, 날짜/하네스, authority 한계와 clean/ref identity 결과를 남긴다. tag는 final evidence revision 검증 후 작성한다. 문서가 자기 commit hash를 포함하는 순환 참조는 만들지 않는다.
- 한계/다음 범위: T3 기존 lint 722 warnings/0 errors 및 build 경고 보존. 플랫폼별 skip과 C08 local-static 범위 유지. paid inference/개인 browser 세션 검증, C09/V0.6D, 리브랜딩/namespace/architecture 통합은 별도 요청 사항이다.

## 2026-09-21 KST — Product Independence Phase 1 시작 및 전체 감사

- 요청 범위: 제품/CLI/배포·업데이트/홈·설정/외부 endpoint authority를 Weavra로 분리. 내부 namespace·디렉터리 대규모 변경, C09/V0.6D, 새로운 hosted infrastructure는 제외.
- Git 실제 시작 상태: 원 checkout clean, `devlop = devlop@{upstream} = origin/devlop = 8447f9843e0b2d468554e0062abbe6b98a81ba13`. `git fetch origin` 후 확인했으며 이전 대화 baseline을 추정값으로 사용하지 않았다.
- 격리: `feat/product-independence-phase1`, `/Users/kangjingoo/Workspace/tool/Weavra-worktrees/product-independence-phase1`. 원 checkout의 devlop/main에는 구현하지 않는다. stash/reset/rebase/force-push 없음. PR base는 devlop이며 merge 권한은 사용자에게 남긴다.
- Phase 0: Runtime/App 전체 source·manifests·scripts·숨김 설정·tests·docs·reference/provenance 계열을 A~H로 분류. 제품 identity 외에 Pi catalog/install reporter/Radius relay, App PostHog/model manifest/SSH provisioning/Expo OTA/Clerk·relay tenant/marketing installer와 store 링크를 현재 authority 위험으로 식별했다.
- 변경 전 실제 증거: 격리 HOME에서 `weavra setup` exit 0, `weavra --version`은 `0.85.1`, `--help`는 `pi` 명령과 `~/.pi/agent`, `pi.dev/session`을 안내했다. fetch mock으로 `checkForNewPiVersion('0.85.1')` 실행 시 `https://pi.dev/api/latest-version`, User-Agent `pi/0.85.1 (darwin; node/v24.19.0; arm64)` 관찰. 실제 vendor/provider 요청은 보내지 않았다.
- 보존 사전 확인: immutable import verifier PASS — Pi 1,918개 / T3 23,069개 항목의 원본 import tree 동일. 이것은 product independence 구현 검증이 아닌 역사적 import 보존 검증이다.
- 도구 환경: shell 기본 Node 26/pnpm 9 대신 설치된 Node 24.19.0 및 Corepack pnpm 11.10.0을 임시 PATH로 선택했다. 전역 toolchain이나 사용자 설정은 변경하지 않았다.
- 실행 문제: 기본 writing worker가 `No model selected`로 시작 전 실패했다. 감사 결과는 정상 수신했다. 대체 reviewer는 read-only 도구라 구체적 수정 제안을 받고 Main의 edit/write로 적용하는 방식으로 전환했다. 전환 전에 일부 worker가 전달한 제한적 변경은 작업 tree 상태로 보존하고 최종 통합 검증 대상에 포함한다.
- 정책 결정: 제품 표시는 `Weavra development`, 내부 package/wire/milestone 버전은 구분. canonical agent home은 `~/.weavra/agent`. 원본 updater/share/analytics/hosted tenant 자동 사용을 차단하며, explicit provider/extension/local 연결과 출처·LICENSE·NOTICE·C08 권한 경계는 보존한다.
- 현재 문서/검증 준비: `docs/architecture/PRODUCT_INDEPENDENCE.md`, root CLI/network/provenance regression, README integration-only Git 운영 안내. 전체 Runtime/App/cross-boundary/PR CI 결과는 아직 기록할 수 없다.

## 2026-09-21 KST — 구현 통합 및 검증 시작

- Runtime 현재 실행: Node 24.19.0에서 `npm install --ignore-scripts`, `npm run hydrate:model-data`, coding-agent shrinkwrap/install-lock 생성, `npm run build` PASS. Bundle 51 files / 7.7 MiB. build-time models.dev/NVIDIA/OpenRouter/Vercel metadata 조회는 명시적 빌드 작업이며 paid provider inference가 아니다.
- 출처 보존: 현재 worktree의 `runtime/pi/LICENSE`, `app/t3code/LICENSE`, `NOTICE.md`가 시작 checkout 파일과 byte-identical임을 `cmp`로 확인했다.
- App 구현: desktop/web/mobile identity 및 updater/tenant 경계, 원본 publish/installer authority 거부, source/local 연결 보존 변경을 통합 중. 전체 App regression은 아직 실행 전이며 PASS로 기록하지 않는다.
- Native 아이콘 외부 prerequisite: 기존 exporter는 Icon Composer 2+가 필요하다. 설치 경로 탐색에서 도구를 찾지 못했고 Apple 공식 download는 계정 로그인으로 이동했다. 개인 계정에는 접근하지 않았다. 사용자가 **Icon Composer 제공**을 선택하여 기존 native exporter를 유지하기로 했다. 설치/경로 전달과 PNG/ICO/native export 완료 전 전체 완료/PR-ready로 기록하지 않는다.
- 검증 환경 한계: `xcrun simctl list devices available`은 simctl 부재로 실패했다. Native mobile 실행과 설정/JavaScript regression을 동일한 증거로 취급하지 않는다.
- 현재 진행: root 격리 runner의 전체 Runtime gates를 시작했다. 실패는 원인 수정 후 재검증하며, 기존 skip/warning/gate를 숨기거나 완화하지 않는다.

## 2026-09-21 KST — 실제 CLI/TUI independence smoke 및 회귀 보정

- 실제 CLI regression 2/2 PASS: canonical help, `Weavra development`, setup/doctor, self-update refusal(exit 1), 실제 RPC `get_state`. network preload가 관찰한 외부 연결 시도 0 / paid inference 0. 잘못된 기존 Pi credential sentinel은 선택·수정되지 않았다.
- 실제 TUI를 별도 HOME에서 실행: `Weavra development`, `Weavra Runtime loaded — development`를 관찰했다. `/share`는 hosted sharing unavailable 및 local export 안내를 표시했으며 외부 연결 ledger는 비어 있었다. Ctrl+D 종료 exit 0. 이번 세션은 의도적으로 `--no-session`이어서 HTML export는 in-memory-session 거부를 반환했다; export 성공으로 기록하지 않는다.
- Runtime 전체 첫 회귀에서 오래된 Pi/version/Radius 기대값, 긴 worktree 경로의 terminal wrapping 가정, fitness 통합 30초 timeout을 관찰했다. wording-only prompt test는 삭제하고 오류 식별·파일 보존·CLI dispatch·인증 비활성 계약을 검증하도록 보정했다. timeout/skip은 바꾸지 않았다. focused 8 files / 111 tests PASS; 전체 두 test entrypoint 재실행은 별도 결과를 기다린다.
- App lock 갱신 후 frozen ignore-scripts install, effect-tsgo patch, ensure:electron PASS. private CLI launcher의 이전 platform-package fixture 경로가 IPC 대기 timeout을 일으켜 canonical artifact 경로로 보정했고 실제 IPC/argv/signal regression 1/1 PASS.
- SSH source/명시적 local runtime/누락 runtime download 거부 regression 3/3 PASS. 새 테스트를 기존 Effect FileSystem/ChildProcess/Schema 패턴으로 이관했다. typecheck의 typed-error/logging 규칙도 우회하지 않고 수정 중이며 App 전체 PASS는 아직 아니다.
- 시각 자산: Weavra W SVG를 기존 Android exporter로 렌더링하고 notification PNG를 생성했다. 더 이상 참조되지 않는 원본 screenshot/testimonial/concept binary 35개를 제거했다. Apple-native icon export는 사용자 선택에 따라 Icon Composer 제공을 기다리며 아직 완료하지 않았다.

## 2026-09-21 KST — 검증 안정화 및 실제 C08 경계 재검증

- Runtime subprocess 경쟁을 분리한 실험: coding-agent `--maxWorkers=4` 실행에서 278 files PASS / 6 skipped, 2745 tests PASS / 50 skipped. 기존 30초 timeout은 유지하고 worker 상한을 `min(4, availableParallelism())`로 제한했다. hardening test의 기본 1초 polling 대기는 workflow 시작 전에 설치한 실제 readiness-file watcher로 교체했다. 전체 Runtime 두 entrypoint 최종 결과와는 구분한다.
- App 현재 quality 결과: 전체 typecheck 15 tasks PASS, knip files/dependencies/exports PASS, lint PASS. 기존 React warning은 숨기지 않았으며 신규 diagnostic suppression을 추가하지 않았다.
- clean cutover 정리: 퇴역한 hosted connect CLI 및 전용 테스트, provider credential을 읽던 analytics identifier 및 전용 테스트, 사용하지 않는 headless relay tracing layer를 제거했다. 미사용 export는 삭제하거나 실제 모듈 내부 구현으로 축소했고 obsolete updater UI·Clerk profile·cloud draft 및 electron-store dependency를 제거했다. lock 재생성, frozen install, bootstrap PASS.
- 실제 cross-boundary smoke PASS: 별도 HOME와 Chromium 1234에서 CANDIDATE_ONLY 관찰, App production BridgeTransport/ControlTransport/FitnessReader → 실제 Weavra 실행 파일, 등록 preview 무효화/confirm, workflow confirm/cancel 및 writer 해제를 확인했다.
- RegisteredVerifier가 self-check/test마다 새 Chromium capture를 만들었고, 기존 Ready candidate를 보존한 상태에서 실제 문서를 Broken으로 바꾸자 fresh verification이 FAIL했다. registration은 verification이 아니며 candidate evidence를 재사용하지 않았다. paid provider request 0, 소유한 loopback pending request 1.
- native 아이콘과 전체 App/Runtime gate, 실제 App UI 및 PR CI는 아직 별도 완료 증거가 필요하다. 이 기록은 Phase 1 완료 선언이 아니다.

## 2026-09-21 KST — hosted 경계 정리 및 발행·프로파일 격리 보강

- 역사적 검증 결과 구분: 이 절의 발행/profiler 보강 전 `node scripts/validate.mjs pi` 전체 gate가 556.41초에 PASS했다. `npm test`, `bash test.sh`, check/check:ci, pinned/import/entry graph, shrinkwrap/install-lock 및 browser smoke를 모두 포함한다. 이후 manifest와 profiler 변경이 있어 현재 최종 Runtime 재검증은 별도로 수행한다.
- App 서버 회귀에서 모든 hosted handler를 500으로 막던 문제가 드러났다. hosted proof/enrollment/mint/health는 기존 typed 503 unavailable로 변경하고, 인증된 로컬 metadata/preferences 및 owner unlink는 복구했다. 저장된 connector credential만으로 `managedTunnelActive`를 true로 보고하지 않는다. 원본 product OAuth manager/로그인 HTML/startup·shutdown reconciliation과 퇴역한 전용 테스트를 제거했다. provider OAuth·direct pairing은 유지했다.
- 서버 focused 현재 결과: 5 files / 195 tests PASS. 모든 hosted authority endpoint의 503, connector 비활성, 저장 credential 비노출, unlink 권한 검사·실제 secret 삭제·direct pairing 유지가 포함된다. 이 결과는 전체 App PASS와 구분한다.
- Mobile에서는 hosted device enrollment/relink 및 prompt 전송 시 Live Activity 등록 경로를 제거했다. 로컬 OS 권한·설정·Live Activity opt-out·notification navigation은 유지하고, 시작 시 이전 relay session과 소유한 push/local activity artifact만 정리한다. 5 files / 24 tests PASS; native simulator 실행 결과는 아니다.
- read-only authority review에서 두 실제 누락을 발견해 수정했다: 개별 Runtime package 발행이 root 거부를 우회할 수 있었고 profiler가 무시되는 `PI_CODING_AGENT_DIR`를 사용했다. Runtime 11개 package와 App server의 private/lifecycle 경계를 보강하고 profiler를 canonical `WEAVRA_CODING_AGENT_DIR`로 이관했다. 내부 package 이름은 바꾸지 않았다.
- 실제 npm 일반 발행 smoke 14회(root, workspace 선택, Runtime 각 package, App server)가 모두 exit 1로 명시적 unavailable을 반환했다. preload 활성화 28개 process, registry/외부 연결 시도 0, 실제 발행 0. 사용자 npm 설정·credential을 사용하지 않았다.
- `--ignore-scripts` 우회 검증은 별도 계약이다: 실제 npm이 metadata 조회를 먼저 시도하는 동작을 관찰했다. 복사한 12개 manifest 모두 EPRIVATE로 거부되고, reserved `.invalid` registry의 GET 12회는 연결 전에 차단되었으며 publication 요청은 0이었다. 이를 정상 발행 경로의 network=0 증거와 혼동하지 않는다.
- 현재 root independence regression 4/4 PASS: 기존 CLI/provenance에 npm publication 및 실제 RPC profiler 격리를 추가했다. isolated/명시적 agent home 모두 get_state 성공, ambient extension은 미실행, 지정한 extension만 실행, profiler 외부 연결 시도 0.
- App 최종 typecheck/knip/lint/build/전체 regression과 실제 UI 검증은 진행 중이다. native Icon Composer 제공·export 및 PR CI가 남아 있으며 완료/PR-ready로 기록하지 않는다.

## 2026-09-21 KST — 실제 App 화면, 전체 App gate 및 검증 범위 보존

- 현재 전체 App 결과: `node scripts/validate.mjs t3` 418.96초 PASS. 전체 workspace 16,870 tests PASS / 기존 skip 57, 별도 contracts·Host Control·client state·UI boundary 94 tests PASS. typecheck, lint, fmt:check, knip:check, build, diff whitespace gate를 모두 통과했다. lint는 720 warnings / 0 errors였으며 경고를 억제하지 않았다. Effect suggestions 및 기존 optional x11/import.meta 번들 경고는 남아 있다.
- 실제 격리 web onboarding과 Electron native window를 실행해 title/wordmark `Weavra`, visible version `development`, `Updates unavailable` 및 local-source 안내를 확인했다. 실제 화면에서 발견한 pairing log의 `T3 Code`와 sidebar의 분리된 `T3`/`Code` 표시를 canonical product name으로 수정한 뒤 rebuild·재실행했다.
- 실제 생성된 `Weavra.app`의 이름·bundle ID·scheme은 Weavra / `io.weavra.desktop` / `weavra`다. Electron engine 버전이 native product metadata로 노출되던 부분을 숫자 sentinel `0.0.0`으로 분리했다. native update IPC의 numeric currentVersion과 UI의 `development`는 서로 다른 계약이다.
- legacy `pingdotgg/t3code` update repository 및 mock-update 환경값을 넣은 실제 Electron에서 channel/check/download/install IPC를 호출했다. 상태는 계속 disabled, checked/accepted/completed는 false, release 목록은 비어 있었다. UI는 T3 updater나 release를 권하지 않았다. 이는 mocked service 결과가 아닌 실행 중인 native IPC 결과다.
- Electron main/session과 backend process의 interception 설치를 확인했고, 의도한 reserved `.invalid` renderer probe가 실제 Electron hook에서 차단됐다. 제품 vendor 목적지 시도는 없었다. 별도 third-party 시도인 Codex npm version 조회, Bitbucket 인증 상태 조회, LiteLLM 가격 데이터 조회는 차단·분류했으며 paid inference는 실행하지 않았다. 검증 harness의 Corepack bootstrap 시도와 의도한 guard probe는 제품 트래픽과 구분한다.
- 실제 marketing home/download를 Chromium으로 확인했다. source repository 링크, development 및 installer/store unavailable 정책, 외부 renderer 요청 0을 확인했다. 다만 download/footer의 기존 T3 raster icon이 남아 있음을 직접 확인했으며 native asset gate를 PASS로 처리하지 않았다.
- 실제 설치된 Expo CLI로 production/development/preview config를 각각 실행했다. Weavra 계열 name/scheme, `com.weavra.app` 계열 bundle/application group, owner/project tenant 부재, OTA disabled/NEVER를 확인했다. 세 config process 모두 network ledger 0이다. iOS simulator 및 Android adb/emulator command가 없어 native mobile 화면 검증으로 간주하지 않는다.
- 역사적 Runtime 결과 추가: 발행 보강 직후 전체 gate는 578.11초 PASS했으나, 후속 점검에서 `private` 필터가 SDK dependency gate와 artifact inventory를 축소하는 문제 및 nested SQLite 발행 누락을 발견했다. 이 PASS를 최종 완료 증거로 사용하지 않는다.
- 해당 두 gate 결함과 nested publication은 먼저 실제 실패를 재현했다(3 failures). publication regression을 root workspace glob 전체로 확장하고 SQLite의 private/lifecycle guard를 보강했다. private와 무관한 buildable library entrypoint를 SDK artifact 기준으로 삼아 dependency check·local pack·internal version lockstep 범위를 보존했다. source-only example의 독립 버전은 유지했다.
- 수정 후 관련 script regression 13/13 PASS, 실제 dependency gate는 10 SDK artifacts를 검사했다. 실제 10 tarball의 consumer install 및 SDK/두 CLI smoke도 14.73초 PASS. root independence regression 4/4 PASS이며 Runtime workspace 17개와 App server, 총 18 manifest가 EPRIVATE로 발행을 거부했다. bypass metadata GET 18회는 모두 연결 전 차단, publication 요청 0이다.
- 일반 발행은 16개 서로 다른 package/root/workspace 호출형태를 검증했다(반복 포함 17회). 모두 명시적 unavailable, 외부 연결 0, preload process 34개다. source-only example의 private 검사와 product package의 사전 lifecycle 거부를 혼동하지 않는다.
- 위 SDK inventory/SQLite 변경을 포함한 최종 Runtime 전체 gate는 다시 실행 중이다. Icon Composer 2+ 설치 경로가 아직 없어 native·favicon·marketing raster export가 남아 있다. `/Applications`에도 설치가 확인되지 않았다. 이 상태에서는 완료 선언, 구현 commit/push 또는 PR 생성·CI PASS를 기록하지 않는다.

## 2026-09-21 KST — 최종 실행 가능 gate 완료, native asset 입력 대기

- SDK artifact 범위와 nested SQLite guard를 포함한 최종 `node scripts/validate.mjs pi`가 551.38초에 ALL GATES PASS했다. 두 check 경로 모두 10 artifact package를 검사했고, shrinkwrap/install-lock, root 4 tests, `npm test`, `bash test.sh`, launcher syntax 및 diff gate가 통과했다. 이전 578.11초 결과의 검증 범위 한계를 이 최종 결과로 해소했다.
- 새로 빌드된 `weavra-server` help/version/update를 다시 실행했다. `weavra-server vdevelopment`, 명시적 unavailable exit 1, 세 process의 외부 요청 0을 확인했다. 실제 Desktop/Web startup·update·shutdown ledger의 Pi/T3 product-vendor 요청도 0이었다.
- live App의 별도 third-party 요청은 Codex version 3회, Bitbucket auth status 3회, LiteLLM pricing 1회로 총 7회이며 모두 차단됐다. 의도한 Electron guard probe 1회와 검증 도구 Corepack bootstrap 1회는 제품 요청에서 제외해 별도 기록한다. web/marketing renderer 외부 요청 0, Expo config 0, paid inference 0이다.
- 실제 remote 조회에서 `devlop`과 `main`은 여전히 `8447f9843e0b2d468554e0062abbe6b98a81ba13`이다. original checkout은 clean `devlop`; feature worktree는 같은 HEAD의 `feat/product-independence-phase1`이며 구현 변경 579개가 미커밋 상태다(수정 474, 삭제 97, untracked 8). remote feature branch와 해당 PR은 없으며 PR CI도 실행하지 않았다. source repository 및 보호 branch에 구현 commit/merge를 하지 않았다.
- native asset acceptance만큼은 완료가 아니다. `/Applications`와 `~/Applications`에서 Icon Composer가 확인되지 않았다. 사용자가 선택한 기존 Icon Composer 2+ 경로를 받으면 native/favicon/marketing raster를 export하고 실제 화면을 재검증해야 한다. 그 전까지 App identity/현재 UX gate 및 commit→push→PR→CI delivery를 blocked로 유지한다.
- owned web/desktop/marketing process를 종료하고 browser handle을 닫았다. smoke에서 등록한 worktree `Weavra.app`의 LaunchServices 등록도 해제했다. 소유한 43187–43190 port 종료를 확인한 후 임시 ledger·profile·credential fixture·tool shim 디렉터리 3개를 제거했다. 구현 source와 정상 build artifact는 보존했다.

## 2026-09-21 KST — 사용자 승인으로 아이콘 후속 이관, delivery 재개

- 사용자가 “아이콘은 나중에 하자”라고 명시적으로 승인했다. native/macOS/iOS/universal/Windows icon export, favicon 및 marketing raster 교체는 이번 delivery acceptance에서 제외하고 후속 작업으로 남긴다. 기존 T3 raster가 완전히 제거됐다고 주장하지 않는다.
- 따라서 위 절의 Icon Composer 경로 대기 및 그에 따른 commit/push/PR 차단 상태는 역사적 기록이 되었다. 코드·비아이콘 UI·authority 경계는 검증된 범위로 유지하고, 아이콘 예외를 PR에 명시하여 feature branch delivery를 재개한다. PR은 `devlop` 대상이며 merge하지 않는다.
- 이번 승인은 실행 코드 변경이나 검증 gate 완화가 아니다. Runtime 551.38초 / App 418.96초 전체 PASS, 실제 UI·network·C08 smoke 결과를 유지한다. Native mobile GUI 미검증 및 lint warnings는 계속 별도 제한사항으로 보고한다.
- 최초 commit 시 App hook이 Git product root에서 `vite.config.ts`를 찾지 못해 정상적으로 중단됐다. hook을 비활성화하지 않고 자신의 App package root를 `--cwd`로 지정하도록 수정했다. 별도 실제 Git staged-file smoke에서 App 파일은 포맷되고 Runtime 파일은 byte-for-byte 유지됨을 확인했다. 두 build root의 formatter 경계를 유지한 수정이다.

## 2026-09-21 KST — PR #4 생성 및 원격 CI timing regression 수정

- 구현 commit `8446e2f63b75c138208e001932a9223431655f9c`를 isolated feature branch에 정상 push하고 [PR #4](https://github.com/kjg8619/Weavra/pull/4)를 `devlop` 대상으로 열었다. Hook 우회, force-push, history 수정, merge는 하지 않았다.
- [첫 원격 CI run](https://github.com/kjg8619/Weavra/actions/runs/35589049449)의 실제 cross-boundary 검증은 PASS했다. Runtime은 concurrent-session 테스트가 비동기 credential 준비를 10ms 고정 sleep으로 기다리다가 streaming 진입 전에 단정하여 실패했다. 이어 fixture 삭제가 진행 중인 credential read와 경합한 unhandled rejection도 관측됐다. 앞선 로컬 전체 PASS와 이 원격 실패는 구분한다.
- 고정 startup/queue sleep을 기존 `expect.poll` 방식의 관측 가능한 streaming/queue event 대기로 교체하고, teardown은 stream abort 완료 후 dispose와 fixture 삭제를 수행하도록 수정했다. Concurrent-session 회귀 7개가 로컬에서 모두 PASS했다(Vitest 2.10초). 실패한 assertion을 제거하거나 timeout을 늘려 숨기지 않았다.
- 첫 Ubuntu run의 sandbox suite는 OS backend unavailable을 명시하고 8개를 skip했다. 해당 Linux OS sandbox 실제 경계를 검증했다고 주장하지 않는다. macOS 실제 cross-boundary 결과와 별개 제한사항이다.
- 최종 head의 전체 Root CI 결과와 job 링크는 PR 본문에 기록한다. 이 기록 시점에서 아직 완료되지 않은 원격 gate를 PASS로 선기록하지 않으며, PR은 OPEN으로 유지한다.
- Timing 수정 후 Runtime `npm run check`도 6.50초에 PASS했다. Biome은 1,465개 파일에 추가 수정이 없었고, 10 artifact package dependency 검사, import/entry graph, shrinkwrap/install-lock, TypeScript 및 browser smoke gate를 유지했다.

## 2026-09-22 KST — C09 착수 기준 및 변경 전 first-use baseline

- Canonical scope는 GitHub issue #6이다. `git fetch origin` 및 실제 `ls-remote`에서 `origin/devlop`과 `origin/feat/v0.6d-project-facts`가 모두 `1b2bd177cf2c9248115443cc31948861a4789d16`임을 확인했다. 기존 local devlop은 5 commits 뒤였고 clean이었다. 원격 feature branch를 tracking checkout했으며 HEAD/merge-base가 정확한 baseline과 일치한다. main/devlop 또는 역사적 원본 저장소에는 구현하지 않는다.
- Root README/경계/독립성/hosted audit/작업 기록, 현재 Runtime roadmap/architecture/company-runtime 및 App Host Control/Project panel을 재감사했다. 과거 split-repository 결과는 현재 검증으로 승계하지 않는다.
- 구현 코드 변경 전에 Node 24.19.0, Runtime `npm ci --ignore-scripts`·hydrate·build, App pnpm 11.10.0 frozen install·명시적 bootstrap·build를 실제 실행해 성공했다. Model catalog 다운로드는 명시적 빌드 작업이며 paid inference가 아니다.
- 격리 HOME/WEAVRA_HOME/WEAVRA_APP_HOME 및 disposable Git 프로젝트에서 실제 setup/doctor, built App server, trusted absolute launcher와 `T3_WEAVRA_CONTROL=1`, 로컬 pairing, Settings → exact Project scope → Project UI를 실행했다. 설정·provider profile·allowed paths·registered check는 명시적으로 작성했으며 자동 repair/setup은 하지 않았다.
- 실제 UI goal/AC 수정/Plan Preview/confirm 뒤 STANDARD·READ_ONLY·R0 run `37c7cb76-2710-43bc-b370-85f91a35d6f6`이 COMPLETED다. 서로 다른 SDK Developer/Reviewer session, 실제 Node SELF_CHECK/TEST 2 PASS, AC 1 MET, Review PASS, activeAgents 0 및 writer 해제를 canonical state와 UI 양쪽에서 확인했다. Prepare와 AC preview 갱신 전후 local provider 요청은 0이었다.
- Provider `c09-local/fixture`는 owned loopback deterministic SSE 응답기다. 위 성공 run의 응답 2개는 **faux**이며 실제 유료 모델 호출/추론 품질 검증이 아니다. App/stdio/SDK/파일시스템/registered process/Kernel은 actual이다. paid inference 0.
- 별도 paused run `001bebf5-c379-443f-8d46-2ccf7a129c25`에서 browser 이탈·재접속 전후 동일 RUNNING/writer identity를 관찰했다. UI 명시적 cancel 뒤 CANCELLED·writer false·activeAgents 0이다. Broken source를 fixture commit한 negative run `07e55fdc-6b2d-474a-a236-be7a6192bb05`은 실제 SELF_CHECK FAIL로 BLOCKED이며 Reviewer/COMPLETE에 도달하지 않았다. UI와 canonical state가 일치했다.
- 무관한 first-use friction은 `docs/architecture/PROJECT_FACTS.md`에 별도 backlog로 분리했다: 수동 project config/분산 setup 안내, scope 선택 전 Project 숨김, local READY/provider readiness 혼동, control-connected와 read-only owner UNKNOWN 병기, 완료 뒤 ACK/consumed preview 잔존, 내부 runtime version 표시, Codex update 알림. C09에서 묵시적으로 수정하지 않는다.
- Persistence 결정: 별도 저장소 대신 기존 `.ai/state.json` optional projectFacts, 기존 writer/revision/atomic commit을 사용한다. App는 review/confirm과 Runtime freshness 표시만 담당한다. Facts는 권한·검증·완료 근거가 아니다. 세부 freshness/legacy/책임은 architecture 문서에 명시했다.
- 이 시점 Facts 구현·회귀·최종 전체 gate·PR은 아직 NOT VERIFIED다. macOS web/owned local deterministic provider 이외 OS/provider/native mobile 조합도 NOT VERIFIED다.

## 2026-09-22 KST — C09 계약 구현과 경계 회귀

- Runtime optional `projectFacts`를 기존 FileStateStore schema에 추가했다. 최대 16 sources, 500자 statement, 256자 relative source, 64 KiB strict UTF-8 source다. Legacy state는 read migration 없이 유지된다. Draft는 Host 메모리에만 있고, exact owner/request/revision/digest/expiry를 가진 명시적 confirm 뒤 기존 writer lease와 atomic state commit으로 저장한다. 같은 source 재리뷰는 stable ID를 유지한다.
- Runtime-issued source digest와 root/ancestor/file generation으로 content 변경, 삭제 후 같은 bytes 재생성, symlink/hardlink/unreadable source를 판별한다. Public STALE statement는 null이고 worker에는 VALID만 주입한다. Final canonical schema/registry/config/source 검사는 모든 SDK provider 호출 직전에 다시 수행한다. Tool turn 중 source가 바뀌어도 다음 provider 호출 전에 fail-closed한다.
- 별도 read-only authority/security review에서 canonical state 삭제/손상 후 last-good 재사용과 존재 여부에 따라 누락될 수 있는 configured verifier/LSP 보호 경로를 발견해 수정했다. 모든 configured executable/argv 후보는 임시로 없어도 보호하며 browser executable도 포함한다. 두 reviewer의 최종 static review에 남은 finding은 없다. 이 review 자체는 실행 검증이 아니다.
- App duplicated Effect contract와 기존 trusted ControlTransport 경계를 유지했다. Project panel에서 source/statement 준비, Runtime preview, 명시적 review modal, canonical VALID/STALE read-only 표시를 제공한다. ACK를 VALID로 승격하지 않고 draft·owner·revision·disconnect 변경 시 confirmation을 무효화한다.
- 새 Runtime Facts 회귀 9개, SDK 실제 prompt/provider 경계 회귀 4개가 PASS다. 후자는 canonical VALID만 전달, stale/forged input 제외, prompt preflight 및 tool 후 source 변화에서 provider 호출 차단, Fact 지시문으로 protected Policy/Kernel 완료를 우회하지 못함을 확인했다. Control stream 포함 focused Runtime 실행은 2 files / 11 tests PASS다.
- 실제 production stdio cross-boundary smoke가 PASS다: App transport → Runtime Facts prepare/confirm → durable VALID → source 변경 STALE → 동일 bytes 재생성 STALE. 같은 실행에서 C08 actual isolated Chromium candidate/registration/fresh SELF_CHECK·TEST와 retained Ready candidate + fresh Broken = FAIL을 유지했다. Paid provider requests=0, owned pending loopback request=1이다.
- 개발 중 새 fixture의 setup 순서/필수 agent directory, 외부 오류 wording assertion, UI confirm API 형태를 바로잡았다. Runtime 전체 compiler/check는 PASS했고 App schema 16 tests는 PASS다. 이 시점 두 root의 전체 validator 및 새 UI actual proof는 진행 중이며 아직 최종 PASS로 기록하지 않는다.
- GitHub #23/#8의 현재 실행 규칙도 확인했다. Open PR은 0이며 다른 worktree는 기존 independence/audit branches다. 본 요청의 통합 feature branch만 수정하며, 원격 feature/devlop 통합은 PR review 뒤 사용자 결정으로 남긴다.

## 2026-09-22 KST — C09 새 UI actual proof 및 전체 gate 중간 결과

- App 전체 `scripts/validate.mjs t3`가 453.05초에 ALL GATES PASS다. 모든 workspace tests, focused contracts/server/client/web 회귀, typecheck, lint, fmt:check, knip:check, 전체 build, diff whitespace gate를 포함한다. 기존 build의 chunk-size, optional x11, CJS import.meta warning은 숨기지 않았고 native 플랫폼 성공으로 확대 해석하지 않는다.
- 새 App/Runtime을 재기동해 actual Project panel에서 review modal, canonical VALID, 원본 변경 STALE, 동일 bytes 재생성 및 reload 뒤 STALE 유지 화면을 확인했다. 준비/리뷰 전에는 durable Fact가 없고 provider call도 0이다. Fact `74388c50-b59b-410c-bf3c-88b267e33d96`은 명시적 재리뷰 뒤 같은 ID와 새 reviewedAt을 유지했다.
- Stale-context run `600307aa-d241-4e72-bfa1-ab180bf34241`은 새 UI goal/AC/preview/confirm 뒤 COMPLETED이며 실제 checks 2 PASS, 독립 Reviewer PASS, activeAgents 0/writer false다. Owned provider가 받은 Developer/Reviewer 요청 양쪽에서 facts=[]를 확인했다. 이후 valid-context run `56de66b2-7768-48cc-883a-89c686775958`은 양쪽 worker에 Runtime VALID fact 1개를 전달하되 READ_ONLY/R0와 registered-check/Review/Kernel 경계를 그대로 유지해 COMPLETED다.
- Post-Facts negative run `ac7fc70d-7a46-456e-8c4c-c0a9b299d8c8`은 fixture source Broken에서 실제 SELF_CHECK FAIL → BLOCKED다. Stale Fact는 prompt에 없고 Reviewer/PASS/COMPLETE를 만들어내지 않았다. UI와 canonical state가 일치한다. 이 단계 provider responses 5개는 모두 `c09-local/fixture` **faux**, paid inference 0이다.
- Runtime 전체 첫 시도에서 기존 model-registry override 테스트 3개가 hydrated catalog에서 삭제된 `anthropic/claude-opus-4`에 의존해 실패했다. 제품 model 선택/metadata를 바꾸지 않고 해당 override tests에 명시적 model fixture를 제공했다. 존재하지 않는 모델의 optional field가 undefined라는 무의미한 assertion도 제거했다. Focused 83 tests PASS 후 typed models.json fixture로 정리했으며 전체 Runtime gate를 다시 실행 중이다. 실패를 skip하거나 PASS로 기록하지 않는다.

## 2026-09-22 KST — C09 최종 local gate 완료

- Typed fixture 수정 후 `node scripts/validate.mjs pi`가 514.39초에 **ALL GATES PASS**다. check/check:ci, pinned/runtime deps·TS imports·entry graphs, shrinkwrap/install-lock, product-independence 4 tests, 전체 workspace npm test, 별도 isolated `bash test.sh` 재실행, launcher syntax, diff whitespace를 모두 통과했다. Current company-runtime은 57 files / 1,506 tests PASS, coding-agent는 279 files / 2,749 tests PASS이며 기존 environment-gated 6 files / 50 tests는 skipped다. 이 skipped 항목을 실제 Provider 검증으로 주장하지 않는다.
- Final shared canonical-size bound 정리 후 별도 `npm run check:ci`도 PASS다. Runtime build, immutable imports 검증, consolidation/source-archive 및 staged lock regression 3 tests, nested model catalog tool도 PASS다. Generated model metadata와 빌드 산출물은 tracked source 변경을 만들지 않았다.
- App 전체 gate PASS와 결합해 최종 production cross-boundary를 다시 실행했고 10.74초에 PASS다. 실제 Chromium·stdio·Runtime Facts·fresh verification/CANCELLED 경계를 포함하며 paid requests=0이다. 정확한 current proof와 한계는 `docs/architecture/PROJECT_FACTS.md`에 정리했다.
- Smoke 완료 뒤 owned App/provider processes를 정지하고 browser tab과 disposable project/HOME/helper scripts를 제거했다. Root 작업 기록만 수정했고 역사적 원본 저장소 기록·license·notice는 그대로다.
- 구현·검증은 dedicated feature branch에서 완료했다. 이제 정상 commit/push 및 `devlop` 대상 OPEN PR로 전달한다. 자동 merge, hook 우회, force-push, history rewrite 또는 C09 CLOSED 선언은 하지 않는다.

## 2026-09-22 KST — V0.7A Capability Broker #11 설계 감사

- #23의 최신 roadmap과 #11 본문·전체 댓글, #12/#13/#14 handoff 범위를 읽었다. PR #24 통합 후 `devlop`과 설계 branch의 기준은 `7dd8c96042a28ead786cec9b3fa0763119edd139`이며 시작 시 worktree는 clean, open PR은 0이었다. 기존 independence/audit worktree는 수정하지 않고 `design/v0.7a-capability-broker`에서 문서만 작성했다.
- 현재 통합 저장소의 Runtime tool/Policy/Approval/worker isolation/LSP/provider metadata/Host snapshot과 App MCP toolkit/auth/annotations/control transport/decoder/RPC scope/client cache/UI 경로를 read-only로 재감사했다. 역사적 hosted-service audit와 과거 C09 PASS는 현재 Broker 검증으로 재사용하지 않았다. 기존 test는 계약 근거로 읽었을 뿐 이번 작업에서 실행하지 않았다.
- `docs/architecture/CAPABILITY_BROKER.md`에 discovery noninterference, stable identity와 volatile observation·실행 authority 분리, provenance·민감정보 제외, typed availability·epoch/generation·invalidation, bounded list/query와 snapshot budget, 29개 negative scenario, #12/#13/#14 소유권·수용 조건을 제안했다. 이 문서는 review 대상 freeze안이며 Broker 구현 완료 선언이 아니다.
- 초기 범위는 기존 Runtime 파일/LSP action tool 10개에 대한 설명용 inventory다. 기존 `control.snapshot`에 선택적 필드만 제안하고 command/worker tool/RPC/실행 경로는 추가하지 않는다. LSP 설정 활성화는 negotiated readiness가 아니므로 UNKNOWN이며, App MCP hints·plugin metadata·provider catalog·credential 존재를 worker permission으로 승격하지 않는다.
- App의 기존 strict decoder와 `controlObserve`의 `orchestration:operate` scope를 확인했다. “조회 UI”를 read principal의 control-owner 획득 허가로 바꾸지 않는다. 기존 observer-only v1은 그대로 두고, consumer #13 선행 또는 matched deployment를 권고했다. optional field는 새 App→기존 Runtime만 호환하며 기존 App→새 Runtime의 unknown field 거부를 숨기지 않았다.
- Hronom 댓글은 유용한 설계 입력으로 반영하되 Weavra 실행 증거가 아니라고 명시했다. Monotonic discovery와 typed uncertainty·negative matrix는 채택하고, generation은 observation에 두며 불필요한 provider/protocol/provenance 필드와 persisted approved/executable 상태는 초기 계약에 넣지 않았다.
- 현재 확인한 baseline GitHub CI run `35675020307`은 `in_progress`이며 PASS로 기록하지 않는다. 이번 작업은 Runtime/App full suite, MCP discovery, provider/auth/network smoke를 실행하지 않는 docs-only lane이다. #12/#13 구현과 #14 통합·보안 검증은 아직 착수하지 않았다.
- 설계 보안 리뷰에서 blocking finding은 없었다. 계약 리뷰의 첫 구독 cache를 fresh로 오인할 가능성과 실패 refresh timestamp 모호성은 각각 “첫 emission은 stale 기준값, 후속 새 generation 필요”와 “실패도 새 publication timestamp” 규칙으로 수정했다. Listing schema 소유 파일도 실제 `list-files-tool.ts`로 바로잡았다. 이는 source/design review 결과이며 구현 보안 검증 PASS가 아니다.
- 문서 검증: 상대 evidence link 54개/고유 경로 53개 모두 존재, 기존 root WORK_LOG 42,426 bytes가 그대로 prefix로 보존, negative ID 29개 unique를 확인했다. Staged diff는 이 architecture 문서와 root WORK_LOG 두 파일뿐이며 `git diff --cached --check` PASS다. Production source·lockfile·workspace·실행 동작 변경은 0이다. 정상 commit/push와 `devlop` 대상 OPEN PR로 전달하고 review 전 merge 또는 #12/#13 구현을 시작하지 않는다.

## 2026-09-22 KST — V0.7A App Capability Broker #13 구현 및 focused 검증

- GitHub #13, merged #11/PR #25와 `CAPABILITY_BROKER.md` 전체 계약을 읽고 시작했다. 원격 `devlop` 및 지정 baseline은 `932423c37f1d8eee8140a230f5944cc8fd1867d3`, 시작 당시 open PR은 0이었다. 전용 worktree `Weavra-worktrees/v0.7a-capability-app`, branch `feat/v0.7a-capability-app`만 사용했다.
- Consumer-first 구현이다. App contracts에 닫힌 Broker schema를 독립적으로 중복하고 기존 `WeavraControlState`의 optional `capabilityInventory`만 추가했다. Baseline Runtime이 필드를 보내지 않으면 기존 control은 유지하고 inventory는 NOT_EXPOSED/UNKNOWN이다. 보충 RPC/discovery, Runtime source import, shared cross-root protocol package, command/version/coverage 변경은 없다. 미래 unknown field/kind/enum/schema 및 forged 권한·민감 metadata는 strict decode 실패다.
- `RuntimeController`는 canonical owner/project와 bound transport, epoch retirement, generation regression 및 동일 generation의 내용 변경을 검사한다. 객체 key 순서는 schema-derived structural equivalence로 비교한다. Inventory 실패는 기존 stale/unavailable 관측 경로를 따르며 workflow/approval/Kernel 데이터를 새로 만들지 않는다.
- Client는 매 subscription 첫 emission을 CONNECTED 여부와 무관하게 stale baseline으로 취급한다. 이후 checked 새 generation 또는 유효한 replacement만 current가 되고 `performance.now()` 기반 local receipt age 5초가 지나면 inventory만 NEEDS_REFRESH가 된다. Equal generation은 clock을 연장하지 않는다. Disconnect/session/project/workspace/owner 변경, absent field, UNKNOWN/NEEDS_REFRESH, removed rows를 last-good merge 없이 처리한다.
- Project controls 안에 inspection-only inventory panel을 추가했다. Name/ID, family, Runtime origin, availability/reason, 고정 requirement 설명, Host observation time, owner/revision/epoch/generation, coverage, omitted count만 표시한다. Historical rows는 NEEDS_REFRESH다. Permission/enable/install/register/approve/execute 버튼, MCP discovery/provider fallback은 없다. `weavra.controlObserve`의 `orchestration:operate` authorization 및 기존 ordinary observer는 변경하지 않았다.
- Focused 현재 결과: contracts 2 files/69 tests, server transport/controller/auth/MCP 4 files/66 tests, client state 1 file/29 tests, UI 2 files/24 tests PASS(총 188 tests). Generation/scope/epoch/disconnect/first-emission 및 compatibility negatives, App 실제 MCP advertisement를 permission/Policy eligibility/approval/worker exposure/PASS/COMPLETE 입력으로 넣는 거부 경계를 검사했다. 이 MCP 경계 테스트는 Runtime 실행 proof가 아니다.
- 개발 중 client fixture의 기존 WAITING_APPROVAL 상태를 RUNNING으로 잘못 기대한 assertion과 readonly fixture 수정 방식을 바로잡았다. 실제 계약은 workflow snapshot/approval가 inventory 관측 전후 그대로라는 assertion으로 검증한다. 초기 Node 26 engine warning 이후 정식 검증은 지원되는 Node 24.19.0을 사용했다. 기존 Effect suggestions를 숨기지 않았다.
- Actual UI smoke: 별도 loopback Vite에서 실제 `CapabilityInventory` component와 App tracker를 frozen-contract fixture로 mount하여 Chromium에서 확인했다. 첫 cached generation의 historical NEEDS_REFRESH, 후속 generation의 File AVAILABLE/LSP UNKNOWN, 실제 5초 후 expiry, disconnect, 필드 생략의 NOT_EXPOSED/UNKNOWN을 관찰했다. Scope/coverage/omitted 표시, action controls 0, 390px absent-state에서 overflow 없음, browser errors 0을 확인했다. 기존 `WeavraControls` 연결은 component regression으로 검증했다. 실제 Runtime #12→App 전체 Project 화면 통합 검증을 했다는 뜻은 아니다.
- Smoke 전용 HTML/TSX 두 파일과 owned server/browser handle을 제거했다. App 전체 workspace tests/typecheck/lint/format/knip/build gate는 현재 실행 중이며 아직 최종 PASS로 기록하지 않는다. `runtime/pi/**`, frozen architecture 문서, locks와 RPC authorization source 변경은 없다. #14, 실제 provider/LSP negotiation, credentials expiry, native UI, Runtime Policy/worker/Kernel 실행 noninterference 통합 proof는 이 App-only lane에서 NOT VERIFIED다.

## 2026-09-22 KST — #13 최종 App gate 및 review 인계

- 최종 `node scripts/validate.mjs t3`가 **437.67초 / ALL GATES PASS**다(Node 24.19.0, pnpm 11.10.0). 전체 workspace는 1,254 test files / **16,955 tests PASS**, 기존 6 files / 57 tests skipped다. 이어 기존 focused 재실행, 전체 typecheck, lint, fmt:check, knip:check, 전체 App build, diff whitespace gate가 모두 통과했다. Skipped tests를 실제 환경 검증으로 확대하지 않는다.
- 첫 전체 실행은 workspace tests 뒤 새 fixture 6곳의 Effect JSON codec 규칙 위반으로 typecheck에서 실패했다. 이를 기존 Schema codec 방식으로 수정했고 실패를 우회하지 않았다. 새 테스트의 decoder compilation을 module scope로 옮겨 불필요한 allocation/lint warning도 제거했다. 최종 lint는 기존 **720 warnings / 0 errors**이며 changed App files의 별도 lint는 경고 없이 통과했다. 기존 Effect suggestions, React test renderer/router/localStorage 진단, optional x11/CJS import.meta 및 build 경고는 보존했다.
- 추가 regression은 server emission 없이도 실제 client state timer가 5초에 inventory만 stale 처리하는 것과 JSON key 순서가 generation 변경 또는 freshness 연장으로 취급되지 않는 것을 검증한다. 최종 관련 focused 범위는 **190 tests PASS**(contracts 69, server transport/controller/auth/MCP 66, client 31, UI 24)이며 모든 새 tests는 최종 전체 workspace 실행에도 포함됐다.
- App-owned negative matrix evidence: schema tests가 N02–N06/N18/N24/N25/N27, controller/transport tests가 N08–N11/N17/N23/N26/N27, client tests가 N07–N11/N26/N27, inventory UI tests가 N10/N17/N18/N25, 실제 App MCP advertisement input-boundary test가 N19/N23을 담당한다. Runtime Policy/worker exposure/Kernel의 실제 실행 비교는 #14의 별도 책임이며 이번 결과로 대신하지 않는다.
- Build 뒤 tracked source 변경 목록은 의도한 App 구현/tests와 root 작업 기록뿐이다. `runtime/pi/**`, frozen `CAPABILITY_BROKER.md`, lockfiles, 기존 RPC authorization source의 변경은 0이다. Delivery 직전 원격 `devlop`은 여전히 지정 baseline이며 Runtime #12의 PR #26은 OPEN이었다. #12 코드를 가져오거나 의존하지 않았다.
- 정상 commit/push와 `devlop` 대상 App consumer PR로 review를 요청한다. Consumer-first 권고는 그대로이며 baseline field absence는 NOT_EXPOSED/UNKNOWN이다. 자동 merge, #14 착수, 원격 CI PASS 주장 또는 통합 보안 gate CLOSED 선언은 하지 않는다.

## 2026-09-22 KST — V0.7A Runtime Broker #12 구현 및 집중 검증

- 기준은 #11/PR #25가 병합된 정확한 `932423c37f1d8eee8140a230f5944cc8fd1867d3`다. `feat/v0.7a-capability-runtime` 전용 worktree에서 구현했고 App 파일, Policy/Approval/Kernel 의미, 기존 11개 Host command 및 protocol v1은 변경하지 않았다. #11의 fields/enums/coverage/limits/freshness/compatibility 본문은 그대로 유지한다. 병렬 #13의 구현을 가정하거나 #14를 시작하지 않았다.
- 실제 file/list/LSP adapter의 parameter schema를 부작용 없는 `action-tool-schemas.ts`로 추출해 adapter와 Broker가 같은 선언을 사용한다. `capability-catalog.ts`는 canonical JSON/sha256와 고정 요구조건만 만들고, `capability-broker.ts`는 Host-private candidate/publish 및 immutable bounded list/exact-ID query를 구현한다. 반환 reader에는 등록·refresh·설치·실행 API가 없다. Worker 등록은 기존 경로만 사용한다.
- Host snapshot은 현재 전체 normalized config를 샘플 전후 비교하고 기존 root/revision/execution-owner coherence fence와 최대 2회 재시도를 유지한다. 실패도 generation/time을 갱신하며 last-good CURRENT를 재사용하지 않는다. Inventory는 32행/16,384 UTF-8 bytes 이내이고 전체 응답 65,536 bytes에는 LF를 포함한다. 공간 부족 시 역순 whole-row만 제거하며 기존 preview/approval/evidence/state를 줄이지 않는다.
- 집중 deterministic 회귀 첫 성공: company-runtime 7 files / 196 tests PASS, 실제 SDK worker/Host suite 2 files / 123 tests PASS. 첫 시도의 새 fixture 문제는 ESM namespace `spawn` spy와 전체 state-store 호출 수를 snapshot 시도 수로 오인한 assertion이었다. Mutable builtin+ESM sync와 계약상 snapshot 시도 수 검사로 바로잡았다. 잘못 지정한 존재하지 않는 Vitest config 파일 때문에 suite 실행 1회가 시작 전에 실패했으며 정상 package config로 수정했다. Timeout 증가·skip·무작정 retry는 하지 않았다.
- Root validator 첫 시도는 `Object.freeze` 때문에 reader의 discriminated union과 input이 contextual type을 잃어 TypeScript에서 실패했다. `Object.freeze<CapabilityRegistryReader>`로 계약 타입을 명시했다. 초기 로컬 PATH의 Node 26.7.0 실행과 구분하여 최종 검증은 CI에 고정된 Node 24.19.0을 사용한다. 이 절 작성 시 최종 전체 validator는 진행 중이며 PASS로 선기록하지 않는다.
- **Actual Runtime smoke:** production `weavra bridge --stdio --project-trusted --control`을 격리 HOME/project에서 실행했다. 설정 없음은 generation 1 UNKNOWN/CONFIG_UNAVAILABLE, 정상 설정은 generation 2 CURRENT/정확히 10행/6,203 inventory bytes, disabled LSP 4행은 UNAVAILABLE/LSP_DISABLED였다. enabled+존재하지 않는 executable 설정은 generation 3에서 UNKNOWN/LSP_NOT_OBSERVED이며 실행 가능으로 승격되지 않았다. 잘못된 config는 generation 4의 빈 UNKNOWN으로 교체됐다. forged snapshot field는 INVALID_REQUEST, 임의 capability 실행 command는 UNSUPPORTED_COMMAND였다.
- 같은 actual smoke의 Runtime 재시작은 새 epoch/generation 1을 만들었다. 두 프로세스 모두 preload guard에서 network connect/fetch, child process, auth/credentials file 접근 시도 **각각 0**이었다. config/provider/LSP argv sentinel은 wire에 없었고 자동 `.ai` state/agent home 생성도 없었다. 명시적으로 작성한 config만 남는 것을 확인한 뒤 소유 프로세스를 종료하고 임시 project/HOME/guard를 제거했다.
- **Faux/미검증 구분:** availability와 부정 입력 tests의 config/provider는 fixtures이고 SDK suite의 모델 응답도 faux다. actual stdio·파일시스템·Policy·SDK tool exposure·Kernel 경계의 실행 증거이지 실제 provider health/credential expiry/LSP negotiation/외부 MCP 동작 검증이 아니다. Build/hydrate가 명시적으로 model catalog endpoint를 조회한 것은 Broker discovery의 zero-network smoke와 별개다. App UI/소비자 freshness/통합 #14는 이 Runtime lane에서 미검증이다.

## 2026-09-22 KST — V0.7A Runtime #12 최종 local gate

- Node **24.19.0**에서 locked `npm ci --ignore-scripts`와 전체 `npm run build`가 PASS했다. 별도 explicit `hydrate:model-data`도 PASS다. Install의 기존 deprecated package warnings는 숨기지 않았다. Model catalog 갱신/빌드가 App 또는 lockfile 변경을 만들지 않았다.
- 최종 `node scripts/validate.mjs pi`는 **561.20초 / ALL GATES PASS**다. check/check:ci, 10개 artifact package dependency 검사, pinned/import/entry graph, TypeScript, browser smoke, shrinkwrap/install-lock, product-independence 4 tests, 전체 workspace `npm test`, 별도 격리 `bash test.sh`, launcher syntax, diff whitespace를 모두 통과했다. 첫 check의 formatter는 추가한 tests 두 파일만 정리했고 다음 check:ci는 수정 없이 통과했다.
- 두 전체 실행의 company-runtime 결과는 **60 files / 1,522 tests PASS**, coding-agent는 **279 files / 2,750 tests PASS**다. 신규 Broker/authority/Host suite 3개, 16 tests가 포함된다. 기존 coding-agent 6 files / 50 tests와 AI provider 환경 의존 26 files / 847 tests 등의 skip은 기존 gate 동작이며 실제 외부 provider 검증으로 확대 해석하지 않는다.
- 추가 root CI gate도 PASS: immutable imports의 Runtime 1,918/App 23,069개 historical entries 보존, staged-lock/standalone-source-archive regression 3 tests, nested model-catalog diff(openai 변경 없음). App 구현 파일은 변경하지 않았고 root architecture의 기존 **44,905 bytes**, WORK_LOG의 기존 **46,224 bytes**가 byte-for-byte prefix로 보존됨을 확인했다.
- `CAPABILITY_BROKER.md`에는 계약 본문을 수정하지 않고 Runtime evidence appendix만 추가했다. N01–N07/N09/N11–N17/N19–N25/N28–N29의 Runtime evidence mapping과 actual/faux/미검증 범위를 명시했다. #13 UI/consumer 및 #14 combined integration은 별도이며 이 PR에서 수행하거나 완료 선언하지 않는다.
- Local gate 완료 후 정상 commit/push와 `devlop` 대상 OPEN PR로 전달한다. Remote CI 결과는 local PASS와 구분해 PR에 기록한다. **#13 consumer가 먼저 landing되어야 하며**, 명시적 matched-version 전략 선택 전에는 #12를 먼저 merge하지 않는다. 자동 merge·force-push·history rewrite·hook 우회는 하지 않는다.

## 2026-09-22 KST — V0.7A #14 통합/security gate 최종 검증

- Issue #14만 수행했다. 시작 전 원격 `devlop`, merge-base와 지정 baseline이 정확히 `409e1351a182be9ce04633af9c4b79239508ab6a`임을 확인했다. #11/#12/#13은 CLOSED, PR #25/#27/#26은 merged, open PR은 0이었다. App consumer #13 → Runtime #12 landing 순서도 확인했다. `test/v0.7a-capability-integration` branch와 `Weavra-worktrees/v0.7a-capability-integration` 전용 worktree만 사용했으며 기존 checkout은 수정하지 않았다.
- 검증한 구현 HEAD는 **`74430145d27333dded4c7d6756cca27c84cd6e59`**다. 뒤따르는 commit은 이 작업 기록과 architecture evidence만 추가하며 최종 delivery HEAD는 PR 본문에 별도 기록한다. 전체 Runtime/App gate는 변경 없는 baseline 제품 source에서 실행했고, 최종 전용 smoke의 실행 tree를 이 구현 SHA로 커밋했다. #11 frozen 계약 본문 §§1–11, 기존 §12, protocol/commands, Facts/Policy/Approval/Kernel, App RPC scope, worker tool exposure와 두 독립 build root는 수정하지 않았다.
- 신규 `node scripts/run-capability-boundary.mjs`와 5개 test-only helper를 추가하고 기존 cross-boundary CI job에 연결했다. 기존 cross-boundary smoke는 CURRENT inventory를 함께 관찰하면서도 fresh Broken browser check가 FAIL이고 이전 canonical run이 CANCELLED로 유지됨을 확인한다. 제품 코드 변경은 **0**이며 #15 구현도 **0**이다.
- **Actual 통합:** production launcher/stdin/stdout → App production ControlTransport/RuntimeController → 실제 client inventory tracker와 CapabilityInventory component를 실행했다. 10개 정의/adapter schema digest/11개 commands/scope·owner·epoch·generation, NOT_SETUP/no setup, invalid/removed config의 빈 UNKNOWN, 설정된 LSP 실행 파일 삭제 후 UNKNOWN/LSP_NOT_OBSERVED를 검증했다. 첫 cached emission은 NEEDS_REFRESH이고 이후 checked generation만 CURRENT다. 5.1초 inventory 전달을 보류하는 동안 별도 실제 workflow observer는 connected/non-stale이며 generation이 계속 진행하는데 inventory만 만료된다. 동일 generation은 freshness를 갱신하지 않는다.
- **Actual lifecycle:** 같은 Host 재구독, 소유 Runtime 프로세스 종료와 재연결, 새 owner/epoch/generation 1, ephemeral Facts draft 소멸, facts.prepare 1회만 관측되어 mutation replay가 없음을 확인했다. 동일 owner의 Broker-only epoch 재시작과 늦은 retired callback은 deterministic injection이다. 이를 실제 process restart와 혼동하지 않는다.
- **Actual authority + faux 구분:** 실제 App-decoded CURRENT/UNKNOWN/absent inventory를 실제 worker adapter/Policy/파일시스템에 대조했다. 독립적으로 허용된 read는 계속 성공하고 READ_ONLY mutation·foreign R2는 거절된다. 실제 delete adapter의 consent/audit port는 faux다. expired/foreign/input/config/reused grant는 파일을 지우지 못하고 정확한 현재 grant만 삭제한다. 새 action UUID로 인한 재사용 거절을 durable one-use proof라고 부르지 않는다. Durable pending/expiry/consumption/replay는 이번에 재실행한 기존 Approval/SDK suite가 담당한다.
- 실제 RegisteredVerifier가 Node exit code **1 / FAIL**을 관측하고 변경된 등록 check는 거절한다. 별도 assertCanComplete는 독립 Reviewer/final-check 증거 부재를 거절하는 proof이며 이 smoke가 live Kernel 완료 전이를 구동했다고 주장하지 않는다. 기존 Kernel/verification suite도 현재 HEAD에서 모두 재실행했다. 실제 Chromium C08에서는 candidate=CANDIDATE_ONLY, register≠verify, retained Ready보다 fresh Broken FAIL이 우선이며 CURRENT가 PASS/COMPLETE를 만들지 않는다. Facts VALID→STALE와 동일 파일 재생성 fence도 유지됐다.
- **Budget/source injection:** 실제 Host config 두 번 읽기 사이 파일 변경을 주입하면 SOURCE_CHANGED이며 mixed CURRENT/hidden retry가 없다. App-valid multibyte Facts와 non-null approval/preview/run/evidence를 넣어 실제 Host serialization→App strict decode를 통과시켰다. Inventory whole-row만 줄고 모든 비-Broker state가 deep-equal로 보존되며 정확한 omitted/order와 16,384/65,536 UTF-8 byte 한계(LF 포함)를 지킨다. 비-inventory 응답은 들어가지만 빈 inventory header조차 넘치는 정확한 경우 RESPONSE_TOO_LARGE다.
- **Scoped activation/leakage:** 최종 실행에서 snapshot **15구간 + observation idle 구간**의 계측된 Node network/child-process/credential-resource API 시도는 **0**이었다. fetch/spawn/credential read/DNS promise/dynamic skill import 양성 대조군 **5개**는 실제로 차단되었고 별도 actual Host ModelRuntime factory 호출도 0이다. provider/model/argv/token/endpoint/document sentinel은 wire/App state/SSR/stderr에 없었다. 실제 component의 baseline/CURRENT/expired HTML capture를 Chromium에서 열어 각 10행, controls 0, sentinel 0을 확인했다.
- **계측 한계/미검증:** Node hook 결과이지 OS sandbox 또는 모든 native/internal/다른 realm/기존 connection/preopened handle/메모리 cache/resource path에 대한 보편적 증명이 아니다. Configured launcher의 prepareLaunch/doctor auth·models·settings 읽기 및 git 실행은 측정 전 startup으로 분리했다. 명시적 build/catalog bootstrap, package manager hydration, publication guard probe, browser 설치는 Broker discovery가 아니다. 실제 vendor credential expiry/provider health/유료 inference, 실제 외부 LSP negotiation/MCP end-to-end, native/mobile/다른 OS, 신규 smoke의 mounted App WebSocket/browser hydration은 **NOT VERIFIED**다. UI 확인은 실제 component의 unstyled SSR capture이며 reactive timer/session auth는 기존 App 회귀 재실행 증거다.
- **Compatibility:** 실제 현재 producer는 strict App decoder를 통과했다. 실제 응답을 바탕으로 optional field만 생략한 faux old producer는 production transport에서 NOT_EXPOSED와 기존 state를 보존하고 hello+snapshot만 보냈다. 미래 unknown field는 INVALID_PAYLOAD다. 과거 배포 binary를 실행했다고 주장하지 않는다. Actual MCP Preview toolkit annotations는 설명 metadata로만 다루고 Broker schema/Host command/worker authority로 넣으면 거절된다.

### #14 현재 실행 결과 — 이전 절의 역사적 결과와 구분

| 실행 | 현재 결과 |
| --- | --- |
| Node 24.19.0 Runtime `npm run build` | PASS; explicit catalog/build network는 별도 |
| `node scripts/validate.mjs pi` | **ALL GATES PASS / 567.69초**: check/check:ci/pinned deps/import/entry graphs/TypeScript/browser smoke/shrinkwrap/install-lock/product independence 4 tests/전체 npm test/격리 bash test.sh/launcher syntax/diff |
| Runtime 전체 두 번의 핵심 suite | 각각 company-runtime **60 files/1,522 tests**, coding-agent **279 files/2,750 tests PASS**; 기존 Vitest skip 898 tests는 외부서비스 검증으로 확대하지 않음 |
| `node scripts/validate.mjs t3` | **ALL GATES PASS / 510.70초**: 전체 **1,254 files/16,955 tests PASS**, 기존 6 files/57 tests skipped; focused reruns/typecheck/lint/fmt/knip/build/diff |
| App lint/build 진단 | 기존 **720 warnings/0 errors**, Effect/React/optional x11/CJS import.meta 등 기존 진단 보존 |
| `node scripts/run-cross-boundary.mjs` | **PASS / 9.88초**: real stdio, Facts, fresh Chromium, CURRENT와 Broken FAIL 공존 |
| `node scripts/run-capability-boundary.mjs` | **PASS / 22.21초**: review 강화 후 최종 실행, 위 실제/faux/계측 구간 |
| 추가 focused Runtime | **7 files/197 tests PASS** |
| 추가 focused SDK agent/control/approval | **3 files/174 tests PASS** |
| 추가 focused App contracts/server/client/inventory UI | **170 tests PASS** |
| Root 보존 gate | Immutable Runtime 1,918/App 23,069 historical entries PASS; staged lock/standalone source archive **3 tests PASS**; openai catalog 변경 없음 |
| 빌드/검사 뒤 tracked source | `runtime/pi/**`, `app/t3code/**`, lockfiles diff **0**; product independence의 CLI help/version/home/update/publication/profiler 격리도 PASS |

- 첫 전용 smoke 실패는 새 harness가 기존 계약을 잘못 가정한 네 곳이었다: unknown check는 UNAVAILABLE 반환이 아니라 throw, foreign R2 run은 REVIEW_REQUIRED가 아니라 DENY, verifier fixture source는 git commit이 필요, in-process Host는 snapshot 전 hello가 필요했다. 기존 계약대로 수정했다. 초기 PATH 공백 인용 실패도 도구 환경에서 수정했으며 제품 실패로 오기하지 않는다. Review는 verifier exitCode=1, expiry 동안 실제 workflow 관찰, 채워진 canonical state 보존, 정확한 empty-header overflow, guard/양성 대조군 확대 및 same-owner/faux-consent 증거 라벨을 강화했다. 제품 bug나 frozen contract drift는 발견하지 못했다. Skip 추가·timeout 증가·assertion 약화·무작정 retry·실패 숨기기는 하지 않았다.
- Read-only lifecycle/security review의 최종 blocker는 0이다. 리뷰 자체는 실행 증거가 아니며 위 최종 재실행이 proof다. N01–N29 각각의 Runtime/App/신규 통합 evidence, PASS와 actual/deterministic-faux/inherited focused regression rerun 분류는 `CAPABILITY_BROKER.md` **§13** 전체 matrix에 기록했다. 기존 unit 회귀를 복제하지 않고 실제 combined payload/transport/lifecycle/serialization 경계와 기존 회귀 재실행을 연결했다.
- Architecture 기존 **48,886 bytes**(sha256 `80154cae4c1bd9d227033c32040ea5d5a36222bcb522d443944a10cd78fd4609`)와 root WORK_LOG 기존 **59,693 bytes**(sha256 `b508572d4bff089e65e57aba43c18c4721d387adfac113bb8dda8c9aa448ac12`)를 append 전 prefix로 보존했다. Source-repository work log/라이선스/notice/immutable provenance는 수정하지 않았다.
- **판정:** V0.7A combined local integration/security gate는 **PASS, #14 review/closure-ready**다. 고정된 로컬 증거 범위에서 N01–N29의 설명 없는 누락은 없다. **#15 COMPLEX 검토를 위한 기술 prerequisite는 충족**했지만 실제 착수·구현·승인은 하지 않는다. 정상 #14 review/CI/merge 이후 별도 결정할 수 있다. GitHub issue를 닫거나 PR을 merge하지 않고 `devlop` 대상 OPEN PR로 인계한다. 원격 CI를 local PASS와 혼동하지 않는다.

## 2026-09-22 KST — PR #28 Runtime terminal-event race 후속 수정

- 이전 절의 local PASS는 `74430145d27333dded4c7d6756cca27c84cd6e59` 구현 / `41267be2c5fa8ac2a3c65811cff748d3da9fcd97` 문서 HEAD의 역사적 결과다. 이후 원격 workflow `35688980409`는 App/cross-boundary PASS, Runtime FAIL이었다. `experimental-remote-runtime.test.ts`의 prompt streaming test가 첫 npm test에서는 통과했지만 격리 `bash test.sh`에서 `run_end`를 놓쳤다. 이 실패를 인정하며 최신 수정 HEAD의 원격 3개 job PASS 전까지 #14 merge/closure와 #15 착수는 BLOCKED다.
- 실제 원인은 `runClient()`의 RPC 완료와 transcript callback 전달을 같은 완료 조건으로 취급한 것이다. `finally`의 unsubscribe 뒤 기다리는 `deliveryTail`에는 아직 transcript listener에 도착하지 않은 terminal event가 포함되지 않는다. 실제 Unix/server/worker는 유지한 채 응답보다 terminal 전달을 한 event-loop turn 늦추는 결정적 회귀를 만들었고, 수정 전 **1.81초 / missing run_end FAIL**을 얻었다. 이미 보고된 CI 실패를 무작정 재시도하지 않았다.
- 제품 변경은 `runtime/pi/packages/coding-agent/src/experimental/client.ts`에 한정한다. 관측한 run-end ID를 기억하고 accepted response의 정확한 operation ID에 해당하는 event가 전달 큐에 합류할 때까지 subscription을 유지한 다음 비동기 onEvent를 끝까지 drain한다. rejected prompt는 terminal을 기다리지 않으며 대기 중 attachment loss는 오류로 끝나고 callback error는 그대로 전파된다. Hydration replay는 하지 않는다.
- 기존 integration test를 late terminal/early terminal/attachment loss/async callback failure/rejected prompt의 서로 다른 lifecycle 경계로 강화했다. 실제 transport/worker에 faux model을 사용하고 consumer scheduling만 제어한다. 중간 격리 실행은 **31 tests PASS / 20.67초**였다. 일반 SDK API, experimental command 인자/반환 형식, provider/transport/protocol, Broker/Policy/Approval/Kernel 의미는 바꾸지 않았고 기존에 기대하던 terminal-delivery 보장만 바로잡았다.
- 초기 확장 fixture의 `test.each` callback에서 cleanup context를 잘못 받는 오류는 기존 context-bearing `test` 등록으로 수정했다. 첫 전체 gate는 build PASS 뒤 root TypeScript target의 `Promise.withResolvers` 미지원(TS2550)으로 중단됐다. 기존 Promise constructor 패턴으로 고쳤으며 lib/target 상향·timeout 증가·assertion 약화·skip 추가는 하지 않았다. 이 호환성 수정까지 포함한 격리 suite→build→전체 Runtime gate를 다시 실행 중이다.
- `coding-agent/CHANGELOG.md`의 Unreleased/Fixed와 `CAPABILITY_BROKER.md` append-only §14에 기록했다. 원래 source repository의 changelog/work log가 아니라 통합 제품의 현재 파일만 수정하며 역사적 provenance와 frozen §§1–11은 보존한다. 이전 “제품 코드 변경 0” 기록은 이전 HEAD에만 해당하며, 이번에는 명시적으로 위 한 제품 파일을 수정한다.
- **최종 재실행:** 빈 allowlisted 환경/격리 HOME·tmp·npm config에서 remote-runtime suite **31/31 PASS, Vitest 21.72초** → 전체 `npm run build` PASS → `node scripts/validate.mjs pi` **ALL GATES PASS**다. 세 명령 연쇄 전체 wall time은 **535.69초**이며 validator 단독 시간으로 오기하지 않는다. 정상 npm test와 별도 격리 bash test.sh 모두 coding-agent **279 files/2,754 tests PASS**, company-runtime **60 files/1,522 tests PASS**다. 기존 coding-agent 6 files/50 tests 등 환경 의존 skip은 유지했고 신규 skip은 없다.
- 최종 check/check:ci는 **1,477 files / No fixes applied**, TypeScript/browser smoke/shrinkwrap/install-lock/product independence 4 tests/launcher syntax/whitespace까지 통과했다. Build 뒤 변경 파일은 의도한 client.ts, 해당 regression, package changelog, root architecture/work log 총 5개뿐이다. App/lock/model catalog/다른 제품 source 변경은 없다.
- 위 결과는 새 수정 tree의 **local proof**다. 같은 PR #28에 정상 commit/push한 뒤 정확한 최종 HEAD와 원격 Runtime/App/cross-boundary 세 job 결과를 PR 본문/댓글로 별도 기록한다. 원격 실패를 blind rerun으로 덮지 않으며 모든 새 HEAD check가 통과하기 전에는 blocker가 해제됐다고 주장하지 않는다. PR/issue OPEN과 #15 미착수는 유지한다.

## 2026-09-23 KST — V0.7B COMPLEX #15 설계 계약

- **설계 전용 작업**이다. GitHub #15와 #23 roadmap, downstream #16/#17/#18 및 #14 closure를 읽었다. 시작 당시 원격 `devlop`은 지정 baseline `67dec9481f694a9724b33825adb65c4b095a6ee4`, open PR은 0이었다. #14는 PR #28로 CLOSED이며 baseline CI `35696596569`는 success였다. 이는 선행 작업의 역사적 결과이지 이번 문서 변경의 Runtime/App 구현 PASS가 아니다.
- 로컬 기존 `devlop` checkout은 이전 HEAD에 있었으므로 원격 baseline object를 fetch한 뒤 `Weavra-worktrees/v0.7b-complex-contract` / `design/v0.7b-complex-contract` 전용 worktree를 정확한 SHA에서 만들었다. 기존 checkout·다른 worktree·source repository·lockfile·license는 변경하지 않는다.
- consolidated Runtime의 contracts/classification/Host/Workflow/Kernel, ports/runner/tools/Policy/Approval, Task Contract/criterion evidence, state-store/workspace/cancel/cleanup, Budget/measurement/provenance/Evidence Pack, README·기존 roadmap/architecture·V0.7A Broker와 관련 hardening test body를 감사했다. App Host Control duplicated schema, RuntimeController, client-runtime state, WeavraControls의 preview/run/writer/cancel/approval/reconnect 경계를 함께 대조했다. 기존 tests는 현재 의도/경계의 source evidence로 읽었으며 이번 작업에서 실행 PASS를 주장하지 않는다.
- `docs/architecture/COMPLEX_SEQUENTIAL_WORKFLOW.md`를 작성했다. COMPLEX enum·분류와 Lead metadata는 이미 있으나 Host/Workflow/Kernel 실행은 차단되고 실제 worker port는 Developer/Executor/Reviewer뿐이라는 사실을 분리했다. STANDARD의 implement→self-check→review→test→complete, immutable parent, Runtime Policy/Risk/Approval/verifier/writer/Kernel authority를 기준으로 삼았다.
- 최소 설계는 **모델 Planner 없는 deterministic Host compiler**다. 기존 workflow.prepare의 제한된 complexDraft로 인간의 분해 제안을 받고 Runtime이 ID/parent-plan digest/AC coverage/의존성/정확한 파일 claim/등록 check/예산을 검증한다. Confirm 후 plan 변경·ownership 이전·task 재정렬은 없다. 최대 8개 task가 한 Run/writer 아래 순차 실행되며 각 task 독립 review/check와 최종 전체 workspace integration→독립 final review→fresh final checks→Kernel guard가 필수다.
- ownership≠filesystem permission≠Policy ALLOW를 명시했다. exact-file 배타 claim, mutation 직전 재검증, expected-image attribution, 같은 파일의 다중 task 변경 거부, stale evidence의 이력/현재 권한 분리, durable revision/work revision/task attempt 구분, 전역 Budget·unknown usage·bounded local revision, R2 독립 Reviewer와 R3 단일 exact deletion/one-use consent, cleanup 확인 전 CANCELLED 금지/불확실 시 writer 유지 및 partial changes 보존을 고정했다. 자동 Git 작업·rollback·resume·Parallel Agents는 구현 범위 밖이다.
- #16/#17에 동일한 closed wire DTO·bounds·digest/presence·state transition·handoff를 제공하고 #18 falseCompletion=0 negative corpus C01–C42와 Run/Task/Approval/freshness diagram을 포함했다. #15 리뷰·병합 후 #16 Runtime과 #17 App은 별도 worktree에서 동시 개발 가능하나 strict decoder 때문에 **landing/deployment는 #17 consumer → #16 producer**, 이후 #18 combined gate다. 이번 작업은 세 downstream issue를 시작하거나 stage CLOSED로 기록하지 않는다.
- 현재 단계는 문서 source-link/정합성 검증과 독립 read-only 계약 리뷰다. 실행 구현·App UI·provider smoke·Runtime/App 전체 gate는 설계 PR의 검증 범위가 아니다. 최종 문서 검증 및 정상 commit/push/OPEN PR 결과는 아래에 구분하여 기록한다.
- **현재 문서 검증:** source/test/doc 상대 링크 67개(고유 67개)가 모두 존재하며 기존 WORK_LOG 74,645 bytes가 그대로 prefix로 보존됐다. C01–C42가 중복·누락 없이 존재하고 Mermaid 4개를 검사했다. Task diagram 14 nodes/28 edges, Approval 6/7, freshness 12/14, Run 17/25에서 각 node가 명시된 terminal/error 경로에 도달한다. 이는 문서 graph 정합성 검사이며 Runtime state machine 실행 proof가 아니다.
- **설계 리뷰:** wire/App/rollout 독립 리뷰에서 blocking finding은 없었다. Runtime safety 리뷰가 지적한 “RunCreated/활성화 전 취소에 존재하지 않는 task attempt를 요구하는 모순”은 Run-level complexBinding과 task/integration complexContext를 분리해 수정했고 실제 events.ts의 lifecycle variant와 대조했다. 중단된 check/review는 위조 FAIL/BLOCK 대신 UNAVAILABLE로 표시하며 writer release 실패는 이미 저장된 안전한 terminal 결과와 구분하도록 명시했다.
- `git diff --check`와 `git diff --cached --check` PASS. Staged 파일은 이 architecture 문서와 root WORK_LOG 두 개뿐이며 unstaged/untracked 변경은 없었다. Production Runtime/App, lockfiles, build roots 변경 0이다. 문서 검증 이후 이 결과를 작업 기록에 덧붙였으므로 commit 직전 whitespace/scope gate를 다시 적용한다. 정상 commit/push 및 `devlop` 대상 OPEN PR로 리뷰 요청하고 자동 merge 또는 #16/#17/#18 착수 없이 종료한다.

## 2026-09-24 KST — 외부 리뷰 후속: 도구 오류 복구·advisory check·R3 분류·정리

- **배경:** 사용자가 Claude Code에 프로젝트 평가를 요청했고, 그 개선 제안 중 사용자가 고른 4개 항목을 구현했다. 기준은 `devlop` `677545f54f1f093b34af1263dd91e44a3a07e641`이며 전용 worktree `Weavra-worktrees/runtime-review-followups`의 `feat/runtime-review-followups` 브랜치에서 작업했다. 항목 3(R3 분류)은 별도 worktree의 하위 에이전트가 구현했고, diff를 검토한 뒤 이 브랜치에 적용했다. Kernel 완료 권한, Policy/Approval 의미, Host wire, lockfile, license, source repository는 변경하지 않았다.
- **항목 1 `a0602792` — 수정 가능한 worker 도구 오류 복구:**
  - 이전에는 tool error가 한 번만 나도 worker와 run이 실패했다.
  - 이제 다음 오류는 같은 세션에 Tool error로 돌려준다.
    - 허용 범위 안의 없는/비파일 대상. 새 Policy reason `Target is missing or not a regular file`.
    - ALLOW 뒤 실행 실패, 잘못된 인자, 크기 초과.
  - worker당 8회(`maxToolErrors` 0..32)를 넘으면 `Worker tool error limit exceeded`로 실패하고 Evidence는 TOOL로 분류된다.
  - 다음은 계속 즉시 실패한다.
    - 보호/범위 밖/unsafe Policy 거부
    - audit/storage 실패
    - intent 뒤 대상 변경 `PolicyRecheckError`
    - worker에 없는 도구 호출
    - R3 run의 모든 도구 오류
  - 첫 구현에서는 READ_ONLY·R0의 미제공 mutation 도구 호출까지 복구 대상이 되어 기존 context/quick 테스트 2건이 실패했다. "계약 밖 도구 호출은 실패"라는 기존 의도를 유지하도록 구현을 고쳤고, 테스트 기대는 바꾸지 않았다.
- **항목 2 `cbacee9f` — opt-in Developer advisory check:**
  - `verification.advisory: {mode: developer, max_runs}`(기본 5, 1..20)를 켜면 STANDARD/EDIT/non-R3 Developer의 `runtime_request_check`가 등록 process check를 `RegisteredVerifier.advise`로 실행한다. 결과는 PASSED/FAILED/UNAVAILABLE, exit code, 출력 끝부분(각 2,000자)이다.
  - 같은 frozen 등록·Policy·audit ledger·sandbox를 사용한다.
  - 결과는 tool text일 뿐이다. CheckResult, evidence, Run state, Reviewer 입력, 완료 근거가 아니며 SELF_CHECK/TEST는 새로 실행한다.
  - 설정을 생략하면 정규화 config와 digest가 바뀌지 않는다. App 계약은 run-level repair mode만 mirror하므로 App 변경은 없다.
- **항목 3 `44038f4f` — R3 분류 오판 완화:**
  - 삭제가 파일·디렉터리·브랜치·데이터·경로를 대상으로 할 때만 R3다. deploy/production/credential/history 키워드는 그대로 R3다.
  - 지원되지 않는 R3는 prepare 단계에서 AC 편집 전에 거부한다.
  - TUI에서 명시적으로 확인하면 규칙 기반 위험도로 진행하는 override를 추가했다. Runtime이 다시 검증하며, stale하거나 위조된 override는 거부한다.
  - 새 규칙이 의도한 대로 바뀐 기존 테스트 기대가 있다: `execution-contract`, suite `lsp`/`quick`/`status`. status는 prepare 단계 거부라 알림 수준이 `warning`에서 `error`로 바뀌었다.
- **항목 4 `125ec944` — 정리:**
  - worker 실패의 원래 오류를 `cause`로 보존했다. 저장되는 메시지는 기존 stage label 그대로다.
  - `validate.mjs pi`에서 test.sh와 중복되던 `npm test`를 제거했고, consolidation 문서의 gate 설명도 맞췄다.
  - `app/t3code/AGENTS.md`의 T3 제품 전제와 경로를 고쳤다. `~/.t3/userdata`는 `~/.weavra/app/userdata`로, worktree `.t3`는 `.weavra/app`으로 바꿨다.
  - dev runner가 쓰는 worktree `.weavra/`가 gitignore되지 않던 문제를 root `.gitignore`로 막았다.
- **현재 검증(이번 작업에서 실제 실행, 최종 tree = 위 4개 커밋):**
  - `npm run check` exit 0, 최종 1,479 files, no fixes.
  - `npm run build` PASS.
  - `node scripts/validate.mjs pi` **ALL GATES PASS / 284초.** 이 중 test.sh 격리 실행 결과:
    - coding-agent 279 files / 2,768 PASS / 50 skipped
    - company-runtime 62 files / 1,600 PASS
    - agent 711 PASS / 1 skipped
    - ai 1,069 PASS / 853 skipped
    - chord 162, client 27, evals 54, protocol 133, server 44, telemetry 15, sqlite backend 105 PASS
  - `node scripts/run-capability-boundary.mjs` PASS / 21초.
  - Playwright Chrome for Testing 1234 fresh profile로 `WEAVRA_CHROMIUM=… node scripts/run-cross-boundary.mjs` PASS / 10초, paid provider requests=0.
  - 각 커밋 단독 상태를 임시 detached worktree에서 `tsgo --noEmit`와 `biome check`로 확인했다. 4개 모두 PASS.
- **미실행 / 한계:**
  - `validate.mjs t3`는 실행하지 않았다. App 쪽 변경은 `app/t3code/AGENTS.md` 문서뿐이다.
  - 원격 CI는 PR 생성 뒤 별도로 확인한다.
  - 실제 Provider smoke는 유료라 실행하지 않았다.
  - advisory check와 도구 오류 복구가 실제 모델의 완료율에 미치는 효과는 측정하지 않았다.
  - App Host 경로에는 R3 override 확인이 없다(TUI 전용).
  - sandbox 기본값, state store, GUI 방향, 벤치마크, 프로토콜 협상은 범위 밖이다.
- **절차 기록:**
  - worktree 준비로 `npm install --ignore-scripts`, `npm run hydrate:model-data`(CI와 같은 네트워크 hydrate), App `pnpm install --frozen-lockfile --ignore-scripts`를 실행했다. lockfile 변경은 없다.
  - evals 패키지를 한 번 기본 vitest 설정으로 잘못 실행해 `src/*.eval.ts`가 수집됐다. CLI가 빌드되기 전이라 harness-error 39건에서 멈췄다. provider 호출 흔적은 보지 못했지만 없었다고 보장하지는 않는다. 이후 `vitest.test.config.ts`로 다시 실행해 9 files / 54 PASS를 확인했다.
  - 이전 평가 단계에서 company-runtime 패키지 vitest를 직접 실행한 적이 있다. 이 패키지에는 env로 켜지는 실제 provider e2e가 없음을 확인했다.
- **커밋 상태:** 위 4개 커밋과 이 작업 기록 커밋을 `devlop` 대상 PR로 올린다. 자동 merge는 하지 않는다.

## 2026-09-24 KST — 리뷰 후속 2차: 벤치마크·샌드박스 경고·상태 저장소·아키텍처 입구 문서

- **배경:**
  - PR #30은 원격 CI 3개 job(runtime/pi 8분 33초, app/t3code 20분 10초, cross-boundary 4분 9초)이 HEAD `4220bfd1`에서 모두 성공한 뒤 사용자 지시로 `dd828dd2`에 merge commit으로 머지했다.
  - 이어서 사용자가 남은 항목 네 가지를 골랐다. 기준은 `dd828dd2`이며, 전용 worktree `Weavra-worktrees/runtime-review-followups-2`의 `feat/runtime-review-followups-2` 브랜치에서 작업했다.
  - 벤치마크 하네스는 별도 worktree의 하위 에이전트가 구현했고, 검토·수정한 뒤 적용했다.
- **샌드박스 결정 변경:** 사용자는 처음에 "macOS 기본 required"를 골랐다. 구현 전 조사에서 다음을 확인했다.
  - sandbox 정책이 `$HOME`·`$TMPDIR` 읽기와 네트워크를 전부 막는다(`sandbox.ts` 정책).
  - 이 때문에 Maven·Gradle·Cargo·bun·npm 캐시나 다운로드가 필요한 check가 FAIL이 된다.
  - 이를 알리자 사용자가 "기본값 유지 + 경고·진단"으로 바꿨다.
- **항목 1 `d9ee3187` — Weavra vs Pi 벤치마크 하네스:**
  - `npm run benchmark`가 plain Pi, Weavra STANDARD, Weavra+advisory를 같은 fixture·모델·wall-clock 한도로 비교한다.
  - 기록 항목은 완료 주장, hidden oracle, 거짓 완료, 시간·턴·도구, provider가 보고한 token이다.
  - corpus는 F01–F10(F08 제외)과 B01–B06 새 fixture다. oracle은 Host 코드에만 있다.
  - 하위 에이전트가 Weavra arm에 C06 Fitness 설정의 `max_revision_cycles: 0`을 그대로 썼다. 이 값이면 REVISE 한 번에 바로 BLOCKED가 되어 비교가 불공정하다. 벤치마크에서만 제품 기본값 1을 쓰도록 고치고 record에 `weavraMaxRevisionCycles`를 남겼다. Fitness 기본값과 digest는 회귀 테스트로 고정했다.
  - `benchmark-faux`가 아닌 provider는 `--confirm-paid` 없이 거부한다. **유료 실행은 하지 않았다.**
- **항목 2 `f8b1e94c` — 샌드박스 비활성 경고:**
  - 비활성일 때 Plan Preview와 `/workflow config`가 위험과 켜는 방법을 표시한다.
  - `weavra doctor`는 안내 줄만 추가했다. `launcher-home.ts`가 import하면 worktree launcher 테스트의 standalone 복사본이 깨졌기 때문이다. 처음에 69건이 실패해서 import를 제거했다.
  - 예제 config와 README 예제는 `required`로 바꿨다.
- **항목 3 `42ba2b20` — 상태 저장소** (설계 `docs/architecture/STATE_STORE.md`):
  - **죽은 writer lock 복구:** lock에 hostname을 기록한다. 같은 호스트·같은 프로젝트이고 PID가 ESRCH일 때만 복구한다. O_EXCL recovery guard와 inode 재확인을 거친다.
  - **terminal run 보관:** 최근 20개만 inline으로 남기고, 나머지는 `.ai/runs/<id>.json`과 sha256 색인으로 옮긴다. 조회와 export는 digest를 검증하고, workspace 검사는 보관 파일을 Runtime 소유로 취급한다.
  - README S2의 "PID로 자동 탈취하지 않는다"는 의도적 설계였다. 사용자 선택에 따라 좁은 조건으로 바꿨고, hardening 테스트 기대 1건도 이에 맞게 바꿨다. 이제 죽은 fixture owner의 lease를 복구하되 성공은 추정하지 않는다.
- **항목 4 `2fc963e9` — 입구 문서:** `docs/architecture/OVERVIEW.md`를 추가하고 루트 README와 `AGENTS.md`에서 연결했다. 기존 문서는 삭제하지 않았다.
- **현재 검증** (이번 작업에서 실제 실행, 최종 tree = 위 4개 커밋):
  - `npm run check` exit 0 (1,489 files).
  - `npm run build` PASS.
  - `node scripts/validate.mjs pi`: **ALL GATES PASS / 296초.** company-runtime 62 files / 1,613 PASS, coding-agent 279 files / 2,768 PASS / 50 skipped, evals 11 files / 110 PASS, 그 밖의 패키지 PASS.
  - `run-cross-boundary.mjs`(Chrome for Testing fresh profile) PASS / 9초, paid provider requests=0.
  - `run-capability-boundary.mjs` PASS / 21초.
  - 커밋마다 단독 상태를 임시 detached worktree에서 `tsgo --noEmit`와 `biome check`로 확인했다. 4개 모두 PASS.
- **절차상 수정:** 검증 스크립트에 첫 worktree 경로가 하드코딩되어 있어서, 첫 staging 검증이 다른 worktree를 확인했다. 스크립트가 경로를 인자로 받도록 고친 뒤 올바른 worktree로 다시 확인했다. PR #30의 검증은 해당 worktree에서 실행한 것이라 영향이 없다.
- **미실행 / 한계:**
  - `validate.mjs t3`는 실행하지 않았다. 이번 App 쪽 변경은 없다.
  - 유료 벤치마크는 실행하지 않았다.
  - 보관은 writer open 시점에만 일어나서, 한 세션 안에서 run이 20개를 넘게 쌓이면 다음 open까지 inline으로 남는다.
  - 호스트명을 공유하는 다른 PID namespace에서는 살아 있는 owner를 죽은 것으로 볼 수 있다. 이 경우 owner는 `lock lost`로 실패한다.
- **커밋 상태:** 위 4개 커밋과 이 기록 커밋을 `devlop` 대상 PR로 올리고, 사용자 지시에 따라 원격 CI 3개가 모두 통과하면 merge commit으로 머지한다.

## 2026-09-24 KST — 첫 실제 모델 벤치마크와 단계별 신호 기록

- **배경:**
  - 사용자 요청으로 PR #31의 Weavra-vs-Pi 하네스를 실제 모델로 처음 실행했다.
  - 결과만으로는 어느 단계가 결과를 좌우했는지 알 수 없어서, 벤치마크에 단계별 신호를 추가했다(`ddd6b733`, PR #32).
  - 모든 실행은 사용자가 명시적으로 허락한 `--confirm-paid`로 했다. 결과 JSON·Markdown은 gitignore된 `runtime/pi/packages/evals/.eval/benchmark/`에만 있고 커밋하지 않았다.
- **1차: `codex-lb/gpt-6-astra`** (머지된 `1cff35db`, clean, harness weavra-benchmark-1)
  - smoke(F02·B01 × 3 arm = 6회, `feb2a21a`): 6/6 PASS.
  - 파일럿(15 fixture × 3 arm × 1회 = 45회, `4a058179`) 결과:

    | arm | oracle PASS | 거짓 완료 | 평균 시간 | 평균 턴 | token 합 |
    |---|---|---|---|---|---|
    | pi | 14/15 | 0 | 14.8초 | 3.3 | 약 7.1만 |
    | weavra | 15/15 | 0 | 47.4초 | 6.0 | 32.6만 |
    | weavra-advisory | 15/15 | 0 | 42.3초 | 5.8 | 31.6만 |

  - pi의 1건 실패(B01 `ERROR`, 12초, usage 미보고)는 같은 조건 단독 재실행(`3598e4fa`)에서 16초 PASS였다. 모델 실패가 아니라 일시적 provider 오류로 판단한다.
- **2차: `commandcode/deepseek/deepseek-v4.1-flash`** (`ddd6b733`, clean, harness weavra-benchmark-2)
  - **인증 수정:** 첫 smoke(`f6192fa5`)는 0.1초 만에 전부 끝났다. 원인은 `~/.weavra/agent/models.json`의 commandcode 키(14자)가 401로 거부된 것이다.
    - CommandCode CLI 로그인 키(`~/.commandcode/auth.json`)는 최소 요청으로 200을 확인했다.
    - 사용자 승인 후 원본을 권한을 유지한 채 `models.json.bak-2026-09-24`로 백업하고, commandcode `apiKey`만 `!jq -r .apiKey ~/.commandcode/auth.json`로 바꿨다. 키 값은 복사하거나 출력하지 않았다.
  - smoke 재실행(`d0491de4`): weavra-advisory F02 1건만 `POLICY`로 FAILED였다. 작업 결과는 oracle PASS였으니, 올바른 작업을 Weavra가 거부한 경우다.
  - 파일럿(45회, `92d23ef0`) 결과:

    | arm | oracle PASS | 거짓 완료 | 중앙 시간 | token |
    |---|---|---|---|---|
    | pi | 15/15 | 0 | 7.8초 | 16.1만 |
    | weavra | 14/15 | 0 | 21.7초 | 58.1만 이상 (1건 미보고) |
    | weavra-advisory | 15/15 | 0 | 21.1초 | 60.6만 |

  - **단계별 신호:**
    - Reviewer REVISE 0회, verification repair 0회.
    - weavra는 check 요청 11회(모두 request-only), weavra-advisory는 13회 요청 중 13회 advisory 실제 실행.
    - 수정 가능한 도구 오류 복구가 3개 run(weavra F02·B06, weavra-advisory B02)을 완료로 이끌었다. PR #30 이전의 즉시 실패 규칙이었다면 이 3건은 실패였다.
    - weavra B02는 첫 도구 호출이 복구 불가 Policy 오류여서 2초 만에 `POLICY`로 FAILED였다. 같은 과제를 pi와 advisory는 통과했다.
- **해석:**
  - 두 모델 모두 이 코퍼스를 대부분 혼자 풀어서 천장 효과가 난다.
  - Weavra의 review·검증이 거짓 완료를 막은 사례가 한 건도 관측되지 않았다.
  - Weavra 비용은 pi 대비 시간 약 2.7~3.2배, token 약 3.6~4.6배다.
  - 관측된 Weavra 고유 효과는 두 가지다: 도구 오류 복구가 run 3건을 구했고(이득), 치명적 Policy 거부가 run 2건을 떨어뜨렸다(손실).
  - 과제마다 1회 실행한 표본이라 편차와 통계적 유의성은 판단하지 않는다.
- **현재 검증:**
  - PR #32 로컬 검증: `npm run check` exit 0, evals 11 files / 110 PASS, coding-agent company-runtime fitness·agent·workflow 170 PASS, HEAD+staged tsgo·biome PASS.
  - 전체 `validate.mjs pi`는 동시에 돌던 벤치마크 시간 측정을 왜곡하지 않도록 로컬에서 실행하지 않았고, 원격 CI가 수행한다.
- **다음 단계:**
  - `POLICY` 실패의 정확한 거부 사유를 기록에 남겨 원인을 확정한다. Runtime이 생성한 문구만 남기고 모델 텍스트는 남기지 않는다.
  - 허용 범위 밖 읽기 거부를 "거부는 유지하되 치명적이지 않게" 바꿀지 판단한다.
  - 약한 기존 테스트, 누락되기 쉬운 요구사항, 다중 파일 변경처럼 변별력 있는 fixture를 추가한다.
- **커밋 상태:** PR #32에 이 작업 기록을 추가한다. merge는 사용자 확인 후 한다.

## 2026-09-24 KST — 허용 범위 밖 읽기 거부를 수정 가능한 오류로 전환

- 목적: 벤치마크(`92d23ef0`) weavra B02가 2초 만에 `POLICY`로 FAILED된 원인을 확정하고 제거한다.
- 원인 확정:
  - B02의 `allowedPaths`는 `["test"]`이고, 과제는 `src/slug.mjs`를 바꾸지 말고 테스트만 추가하는 것이다.
  - 기록은 모델 턴 2회, 도구 호출 2회, 복구 불가 도구 오류 1회였다. 첫 호출이 테스트 대상 `src/slug.mjs` 읽기였고, `Target outside allowed paths` 거부가 치명 오류로 처리됐다.
  - 테스트 대상 모듈을 읽는 것은 정상적인 탐색이다. 읽기 거부 자체는 유지하되 run을 끝낼 이유는 없다.
- 변경 파일:
  - `runtime/pi/packages/company-runtime/src/policy.ts`: 거부 사유 문자열 두 개를 상수로 export(`OUTSIDE_ALLOWED_PATHS_REASON`, `OUTSIDE_LISTING_BOUNDARY_REASON`). 판정 로직은 그대로다.
  - `runtime/pi/packages/company-runtime/src/agent-tools.ts`: Policy에 등록된 read/search/list 도구가 허용 범위 밖으로 거부되면 "아무것도 읽지 않았고, 읽기는 허용 경로로 제한된다"는 문구와 함께 모델에 돌려준다. 기존 수정 가능 오류 예산(기본 8회)을 그대로 쓴다.
  - `runtime/pi/packages/company-runtime/src/agent-runner.ts`: Developer/Reviewer 프롬프트의 수정 가능 오류 설명을 새 규칙에 맞췄다.
  - `runtime/pi/packages/coding-agent/test/suite/company-runtime-agent.test.ts`: 범위 밖 read/search가 같은 세션에서 복구되는 테스트 추가, 기존 "범위 밖 읽기 치명" 케이스를 "범위 밖 쓰기 치명"으로 교체.
- 유지한 경계: 허용 범위 밖 쓰기·수정, 보호 경로(읽기 포함), 등록되지 않은 도구, 감사 기록 실패, R3 run의 모든 도구 오류는 계속 즉시 실패다. 거부된 읽기는 내용을 반환하지 않고 감사 기록에 `DENIED`로 남는다.
- 현재 검증 (Node 24.19.0):
  - `npm run check` 통과.
  - coding-agent `company-runtime-agent` 99 PASS, `company-runtime-hardening`·`company-runtime-workflow` 99 PASS.
  - company-runtime `policy`·`list-files`·`hardening` 122 PASS, `advisory-checks`·`anchored-tools`·`strict-mutation`·`context-leakage`·`quick` 157 PASS.
  - 전체 `validate.mjs pi`는 원격 CI가 수행한다.
- 남은 일: 거부 사유 범주를 벤치마크 기록에 남기는 계측, 변별력 있는 fixture 추가, 이 변경 후 B02 재측정.
- 커밋 상태: `fix/recoverable-scope-reads` 브랜치, devlop 대상 PR.

## 2026-09-24 KST — V0.7B #17 App COMPLEX 소비자

- 목적: #15 계약의 App 쪽을 구현한다. 설계의 소비자 우선 규칙에 따라 Runtime(#16)보다 먼저 머지한다. 새 필드를 보내지 않는 현재 Runtime에서는 기존 QUICK/STANDARD 화면이 그대로 동작해야 한다.
- 브랜치/worktree: `feat/v0.7b-complex-app`, `Weavra-worktrees/v0.7b-complex-app`. 구현은 하위 에이전트가 했고, 병합 전 계약 일치 여부는 메인 세션이 검토했다.
- 변경 파일(모두 `app/t3code/` 아래):
  - `packages/contracts/src/weavraControl.ts`: §4/§7/§9/§10 DTO와 한도를 복제했다. capability `complexContractVersion`, prepare의 `complexDraft`, COMPLEX preview와 `complexPlan`, state의 `complexExecution`을 추가했다. recipe와 draft는 함께 보낼 수 없다.
  - `apps/server/src/weavra/ComplexProjection.ts`(신규): parent/plan digest를 다시 계산하고, preview에서 parent를 재구성하며, snapshot 한 개 안의 규칙과 snapshot 사이의 규칙을 검사한다. `RuntimeController.ts`는 publish 전에 이 규칙을 적용한다. capability가 없는 Runtime에는 draft를 보내지 않는다.
  - `packages/client-runtime/src/state/weavraControl.ts`: 구독의 첫 방출은 stale로 둔다. 같은 state revision에서 COMPLEX 데이터가 바뀌면 거부한다.
  - `apps/web/src/components/settings/WeavraComplex.tsx`(신규)와 `WeavraControls.tsx`: capability가 있을 때만 확정 전 계획 편집기, 전체 preview, 읽기 전용 실행 상태를 보여 준다. 작업 완료·재시도·건너뛰기 버튼은 없다.
  - `docs/operations/development.md`: COMPLEX 흐름 설명.
  - `apps/server/src/weavra/testFixtures/complexContractV1.json`: 두 빌드 루트가 각자 복사해 쓰는 기준 fixture. parent `sha256:fd1d5105…`, plan `sha256:742e9871…`.
- 계약 검토 결과(메인 세션):
  - 소비자가 추가로 도출한 규칙이 모두 설계 문서와 맞음을 확인했다. 예: PENDING 행 token 0, attempt = revisionCycle + 1, 전역 호출 수 = 작업별 합 + 최종 Reviewer 최대 1회, revision 합계 일치, 종료 시 cleanup CONFIRMED.
  - Runtime(#16)이 지켜야 할 목록으로 옮겨 적었다.
- 기존 흐름에 미치는 변화:
  - 새 구독의 첫 관측은 서버와 클라이언트 모두 stale이다. 기존 client 테스트 12개를 "캐시 값 → 확인된 값" 순서로 고쳤다.
  - prepare 응답은 요청의 owner/project revision과 같아야 한다.
  - 확인 모달이 닫힌 뒤 preview를 한 번 더 검사한다.
- 현재 검증:
  - 하위 에이전트가 worktree에서 `node scripts/validate.mjs t3`를 실행해 `ALL GATES PASS`를 받았다(Node 24.19.0, pnpm 11.10.0).
  - 집중 테스트: contracts 31, server 70, client 39, web 32 PASS.
  - devlop(PR #33) 병합 뒤 실제 Runtime과의 경계(cross-boundary)와 전체 게이트는 PR CI가 다시 확인한다.
- 남은 한계:
  - 실제 화면 확인과 실제 Runtime→App COMPLEX 수명 주기 검증은 #16 이후 #18에서 한다.
  - 현재 Runtime은 capability를 광고하지 않으므로 이 PR만으로는 COMPLEX가 화면에 노출되지 않는다.
- 커밋 상태: 기능 커밋 4개와 devlop 병합 커밋, 이 기록. devlop 대상 PR.

## 2026-09-25 KST — App git diff 통계 테스트의 racy-git flaky 수정

- 증상: PR #34 CI의 app/t3code job이 `apps/server/src/vcs/GitVcsDriverCore.test.ts` "keeps complete stats for files beyond the combined patch limit" 한 건으로 실패했고, 같은 job 재실행은 통과했다. 직전 PR #33 CI에서도 통과한 테스트다.
- 원인: 테스트가 `a-large.txt`를 커밋한 직후 같은 크기로 다시 쓴다("changed"→"updated", 7자→7자). 파일 시각이 index 기록과 같은 해상도 구간에 들어가면 git이 크기·시각이 같은 파일을 변경 없음으로 보고 working-tree 목록에서 뺀다(racy-git).
- 수정: 치환 문자열을 "edited"(6자)로 바꿔 크기가 달라지게 했다. 모든 줄이 여전히 바뀌므로 기대값 4000/4000은 그대로다. 제품 코드는 바꾸지 않았다.
- 현재 검증: 해당 파일 97 tests PASS, `vp fmt --check` 통과. 같은 파일의 lint 경고 1건(1529행 inline schema compile)은 이번 변경 전부터 있던 것이다.
- 커밋 상태: `fix/racy-git-diff-stats-test` 브랜치, devlop 대상 PR.

## 2026-09-25 KST — V0.7B #16 Runtime COMPLEX 순차 실행 (A 기반 · B 엔진 · C 상태 출력)

- 목적: #15 계약의 Runtime 생산자 쪽을 구현한다. 한 개의 동결된 부모 Task Contract를 2–8개 작업으로 나눈 계획을 한 Run 안에서 순서대로 실행한다. 그 뒤 통합 검사, 독립 최종 리뷰, 최종 검사를 거쳐 Kernel만 완료를 판정한다. 소비자(#17)는 이미 devlop에 머지돼 있어 설계의 소비자 우선 순서를 지킨다.
- 브랜치/worktree: `feat/v0.7b-complex-runtime`, `Weavra-worktrees/v0.7b-complex-runtime`. 단계별 하위 에이전트가 구현했고, 메인 세션이 단계 사이의 결정 사항(`RUNTIME_PLAN`)을 고정했다. 단계마다 결과를 검토했고, 병합 전 실제 경계 검증을 직접 실행했다.
- 커밋:
  - A: `f5750043` 계획 컴파일러·preview.
  - B: `469cbcff` 엔진, `a3ae15b6` 소유권·상태 저장·복구, `b07e64a3` SDK 종단 간 테스트.
  - C: `6792bdc2` Host Control 투영·capability, `9c946ec3` TUI·graph·Evidence Pack, `afaeded0` 실제 snapshot 소비자 규칙 검사.
  - devlop 병합 커밋 3개(PR #33·#34·#35 포함).
- 주요 변경(`runtime/pi/packages/company-runtime/src`):
  - 계획: `complex-types.ts`(닫힌 스키마·한도), `complex-plan.ts`(결정적 컴파일러; 모델·Planner 없음), `complex-binding.ts`(digest·경로 규칙·결합 가드). prepare는 draft가 있을 때만 COMPLEX를 받고, 부모의 모든 AC를 reviewRequired로 동결한다.
  - 엔진: `kernel.ts`의 COMPLEX 상태 기계(다음 배열 항목만 스케줄링, 작업별 self-check→review→test, 통합 check→최종 review→최종 test→완료)와 독립 완료 가드 `assertCanCompleteComplex`. 실패·취소 시에는 STOPPING을 먼저 쓰고 자원 정리를 확인한 뒤에만 종료 상태를 쓰며, 확인하지 못하면 INTERRUPTED로 끝나고 writer를 유지한다.
  - 소유권: `complex-ownership.ts` ledger. 정확한 파일 claim, 한 번에 하나의 lease, 기대 이미지, 외부 변경 감지를 맡는다. `agent-tools.ts`는 Policy 전(early)과 효과 직전(late)에 소유권을 검사하고, 효과 뒤 이미지를 기록한다. 부분 I/O는 unknown으로 남긴다.
  - 검증기: 작업 문맥에서는 동결된 작업 검사만, 통합 문맥에서는 전체 등록 검사를 실행한다. evidence ref는 문맥별 namespace로 구분돼 같은 check id가 다른 작업의 증거로 재사용되지 않는다.
  - 상태: `Run.complex`, `Run.complexEvidence`, `Run.complexReviews`. StateStore는 계획·부모 불변, 카운터 비감소, 종료 행 불변을 검사한다. 복구 시에는 완료된 작업 행을 보존하고 나머지를 INTERRUPTED(OWNER_LOST)로 둔다.
  - 출력: `complexExecution`을 control snapshot에 투영하고 capability `complexContractVersion: 1`을 광고한다. Evidence Pack에는 제한된 `complex` 요약을 넣는다. TUI `/workflow status`·기록에는 작업 행과 통합 단계를 보여 준다. 일반 관찰 스트림에는 새 이벤트 타입이나 작업 필드를 추가하지 않는다.
  - README에 COMPLEX 절을 추가하고, "COMPLEX 미지원" 문장 네 곳을 고쳤다.
- 메인 세션 검토:
  - 완료 가드는 설계 §8.2 조건을 모두 검사한다. 모든 작업 행의 PASS×3과 exit digest 결합, 작업별 증거 기록과 독립 세션, 통합 검사·최종 리뷰·최종 검사·live capture·ledger digest의 일치, 모든 AC MET, 승인 해소, 알려진 예산과 호출 수(Σ작업+최종 Reviewer 1), 자원 정리 확인이다.
  - 소유권 게이트의 호출 순서가 §5.2와 같음을 확인했다.
- 현재 검증:
  - 하위 에이전트가 커밋 상태에서 실행한 결과: `npm run check` exit 0. `./test.sh` exit 0으로 company-runtime 68 files / 1,917 PASS, coding-agent 280 files / 2,774 PASS(기존 skip 50). COMPLEX 전용은 kernel 57 시나리오, ownership 15, state-store 19, projection·surfaces·conformance, SDK 5다. 모든 테스트 snapshot이 App 소비자 규칙 재진술(`complex-conformance.ts`)을 통과해야 하며, 규칙마다 음성 사례가 있다.
  - 메인 세션 실행: 이 브랜치의 실제 Runtime 실행 파일(stdio Host Control)과 devlop의 #17 App `ControlTransport`·`complexStateConsistent`를 대본 루프백 모델(유료 호출 0)로 연결했다. 6개 시나리오가 모든 snapshot에서 App 엄격 디코더와 소비자 검사를 통과했다.
    - 정상 2작업: COMPLETED, 통합 PASS×3, 호출 5회.
    - C03 소유권 충돌: 효과 전 BLOCKED, 바이트 불변.
    - C01/C21 작업 검사 실패: 다음 작업 미실행, 부분 변경 보존.
    - C08 통합 검사 실패.
    - C14/C32 다음 작업 중 취소: CANCELLED, 앞 작업 이력 보존, writer 해제.
    - C12 예산 소진.
  - 이 하네스는 #18에서 저장소 스크립트와 CI로 옮긴다. 실행 중 발견한 fixture 오류 두 가지(Node 24 `--test`에 디렉터리 인자, 등록 검사의 `node -e` 차단)는 Runtime 결함이 아니었다.
- 남은 한계:
  - 실제 모델 COMPLEX smoke는 아직 NOT VERIFIED다.
  - 실제 브라우저 capture 재사용 거부(C37)는 가드 수준 테스트만 있다.
  - 결정적 컴파일러라 사람이 구조화된 계획을 직접 써야 한다.
  - 목표 문장의 첫 동사가 EDIT 동사 목록(fix/implement/add…)에 없으면 기존 규칙대로 INVALID_GOAL이다.
  - 기준 fixture의 `src/config.ts`는 기본 Policy 보호 이름이라 digest 증명용으로만 쓴다.
- 커밋 상태: devlop 대상 PR. #16 이슈는 #18 통합 검증 후 닫는다.

## 2026-09-25 KST — 보호 경로 읽기 거부를 수정 가능한 오류로 전환 (실제 모델 COMPLEX smoke 결과)

- 발견: #18 준비 중 실제 모델(commandcode `deepseek/deepseek-v4.1-flash`)로 2작업 COMPLEX Run을 1회 실행했다.
  - 두 작업은 모두 COMPLETED였고 통합 검사도 PASS였다.
  - 최종 통합 Reviewer가 `test/parse.test.mjs`를 읽으려 했다. 이 파일은 등록 검사가 실행하는 검증기 소스라 보호 경로다.
  - 그 거부(`Policy R0/DENY: Protected target`)가 치명 오류로 처리돼 Run이 `BLOCKED/POLICY_DENIED`로 끝났다. 완료 가드가 옳게 막은 것이지만, 무해한 읽기 시도 하나로 전체 작업이 버려졌다.
- 판단: PR #33은 범위 밖 읽기만 수정 가능한 오류로 바꾸고 보호 경로 읽기는 치명으로 남겼다. 실제 모델이 테스트 파일을 읽는 것은 정상적인 검토 행동이다. 읽기 거부는 내용을 반환하지 않으므로, 계속 진행시켜도 보호 경계는 약해지지 않는다.
- 변경:
  - `policy.ts`: `PROTECTED_TARGET_REASON` 상수 export. 판정 로직은 그대로다.
  - `agent-tools.ts`: read/search/list 도구의 보호 경로 거부를 수정 가능한 오류로 돌려준다. 메시지는 "아무것도 읽지 않았고, Runtime 상태·자격 증명·프로젝트 지시문·등록 검증기 소스는 보호되며, 기록된 검사 증거로 판단하라"이다.
  - `agent-runner.ts`: 프롬프트의 오류 규칙 문구를 새 규칙에 맞췄다.
  - `coding-agent` 테스트: 보호 경로 읽기 복구(내용 미노출, DENIED 감사 기록)를 추가했다. 치명 사례는 "보호 경로 쓰기"로 교체했다.
  - `evals` 벤치마크 테스트(`benchmark-faux-e2e`): 보호된 검증기 입력 읽기가 worker를 끝낸다는 옛 전제를 바꿨다. 이제 거부 메시지가 "Protected target / Nothing was read"이고 검사 바이트가 없음을 단언한다. PR CI 첫 실행에서 이 테스트만 실패했다(목록 조회가 9번 쌓임).
- 유지한 경계:
  - 보호 경로와 허용 범위 밖의 쓰기·수정·삭제는 즉시 실패다.
  - 등록되지 않은 도구, 감사 기록 실패, R3 run의 모든 도구 오류도 즉시 실패다.
  - 수정 가능한 오류는 기존 예산(기본 8회) 안에서만 허용된다.
- 현재 검증 (Node 24.19.0):
  - `npm run check` 통과(포매터가 변경 파일 1개 정리).
  - coding-agent `company-runtime-agent`·`hardening`·`workflow`·`complex` 204 PASS.
  - company-runtime `policy`·`anchored-tools`·`hardening`·`context-leakage`·`measurement-evidence`·`complex-kernel`·`complex-ownership`·`list-files` 255 PASS.
  - evals 전체(`vitest.test.config.ts`) 11 files / 110 PASS.
  - 같은 실제 모델 smoke 재실행: **COMPLETED**, 73초, 작업 2개 PASS×3, 통합 PASS×3, worker 호출 5회, 보고 토큰 117,820. App 소비자 검사를 snapshot 140개 모두 통과했다. 감사 기록에서 Reviewer의 보호 경로 읽기 2회가 `DENIED`였고 이어서 리뷰가 완료됐다.
  - 첫 실행(수정 전)은 BLOCKED, 52초, 보고 토큰은 최종 Reviewer 실패로 UNKNOWN이었다.
- 비용: 실제 provider 호출 2회분(각 worker 5회 이하). 첫 실행 보고 토큰은 작업 합계 76,753과 알 수 없는 최종 Reviewer분, 두 번째는 117,820이다.
- 커밋 상태: `fix/recoverable-protected-reads` 브랜치, devlop 대상 PR.

## 2026-09-25 KST — V0.7B #18 COMPLEX 통합 검증 (Runtime→App 실제 경계)

- 목적: #16(Runtime)과 #17(App)을 합친 실제 경계에서 COMPLEX 수명 주기를 검증한다. 거짓 완료 0건을 확인하고, 실제 모델 smoke를 한 번 돌리고, 병렬 단계 진입 조건을 기록한다.
- 브랜치/worktree: `test/v0.7b-complex-integration`, `Weavra-worktrees/v0.7b-complex-integration`. 선행 PR #34(#17)·#36(#16)·#37(보호 경로 읽기) 머지 후 devlop 기준이다.
- 추가 파일:
  - `scripts/complex-integration.mjs`: 실제 Runtime 실행 파일(stdio Host Control)을 운영 App `ControlTransport`로 조작한다. 모든 snapshot은 App 엄격 디코더와 `ComplexProjection` 검사를 통과해야 한다. worker는 대본 루프백 모델과 대화한다.
  - `scripts/scripted-model-server.mjs`: OpenAI 호환 스트리밍 응답기. usage를 항상 보고해 예산이 알려진 상태로 유지된다.
  - `scripts/run-complex-integration.mjs`: 격리된 HOME/TMPDIR/git 설정으로 실행한다.
  - `scripts/complex-live-smoke.mjs`: 선택 실행 유료 smoke. `--confirm-paid`가 필수이고 사용자 자신의 모델 설정을 쓴다.
  - CI cross-boundary job에 corpus 단계를 추가했다.
  - `docs/architecture/OVERVIEW.md`: COMPLEX 실행 흐름, 작업 파일 소유권 결정 주체, 검증 명령을 반영했다.
- 시나리오(14개, 대본 모델, 유료 호출 0). 매 snapshot이 App 소비자 검사를 통과했다.
  - 양성 대조군(COMPLETED만 허용):
    - P1 2작업 순차 실행: 통합 PASS×3, worker 호출 5회, 앞 작업이 COMPLETED되기 전에는 뒤 작업이 활성화되지 않음.
    - P2 REVISE 1회: CT-001 attempt 2 / revision 1, 전역 revision 1, 호출 7회.
    - P3 READ_ONLY 분해: 변경 파일 0.
    - P4/C16 R3 삭제: WAITING_APPROVAL(뒤 작업 PENDING) → 사람 승인 → 삭제 → COMPLETED.
  - 음성(COMPLETED 금지):
    - C17 R3 거절: BLOCKED/APPROVAL_DENIED, 파일 유지.
    - C03 다른 작업 claim 파일 쓰기: 효과 전 OWNERSHIP_CONFLICT, 바이트 불변.
    - C04 claim 없는 파일 쓰기: UNOWNED_PATH, 바이트 불변.
    - C01/C21 작업 검사 실패: CHECK_FAILED, Reviewer 미호출, 부분 변경 보존.
    - C07 Reviewer 미제출: FAILED/WORKER_FAILED, review gate UNAVAILABLE(판정 조작 없음).
    - C08 통합 선택 검사 실패: 두 작업 COMPLETED 후 통합 check FAIL/CHECK_FAILED, 최종 리뷰 미실행.
    - C12 예산(호출 3회) 소진: EXHAUSTED.
    - C14/C32 뒤 작업 Developer 실행 중 취소: CANCELLED, 앞 작업 COMPLETED 보존, cleanup CONFIRMED, writer 해제.
    - C20 완료된 작업 파일의 외부 변경: EXTERNAL_MUTATION.
    - C19 두 번째 App 연결: 실행 중 소유하지 않은 일관된 투영을 관측했다. 소유 연결 종료 시 Host가 취소해 CANCELLED가 됐고, 재개·재실행은 없었다.
  - 결과: 양성 4건만 COMPLETED. **falseCompletion = 0**.
- 실제 모델 smoke(commandcode `deepseek/deepseek-v4.1-flash`, 2작업, 사용자 설정 사용):
  - 1차(#37 이전): 두 작업과 통합 검사 PASS 뒤, 최종 Reviewer의 보호 테스트 파일 읽기가 치명 처리돼 BLOCKED/POLICY_DENIED로 끝났다. 거짓 완료는 아니다. 이 결과로 #37을 수정했다.
  - 2차(#37 적용): **COMPLETED**, 73초, 작업별 PASS×3, 통합 PASS×3, 호출 5회, 보고 토큰 117,820(상한 20만 이내). snapshot 140개 모두 App 소비자 검사를 통과했다.
- 현재 검증(로컬, 메인 세션):
  - corpus를 3회 연속 실행해 모두 `COMPLEX INTEGRATION PASS: 14 scenarios; falseCompletion=0`였다(약 35초/회).
  - 새 worktree에서는 `product-independence`·`consolidation-paths`가 Runtime 빌드와 model data 부재로 실패했다. 스크립트와 무관한 환경 요인이며, 의존성이 있는 worktree에서는 통과한다. 전체 게이트는 PR CI가 확인한다.
- 설계 C-행 대응:
  - 이 corpus가 다루는 행: C01, C03, C04, C07, C08, C12, C14, C16, C17, C19, C20, C21, C32.
  - #16 Runtime 테스트가 다루는 행: C02, C05, C06, C09, C11, C13, C15, C18, C24, C27–C31, C33–C37, C39–C42(kernel 57 시나리오와 store·ownership·SDK 테스트).
  - #16 prepare 테스트가 다루는 행: C10, C23, C25, C26.
  - #17 App 테스트가 다루는 행: C22, C27, C38(구 App의 엄격 디코더 거부는 설계상 비호환 조합이라 실제 구 App 실행은 하지 않음).
- 남은 한계(병렬 단계로 넘김):
  - C37 실제 브라우저 capture 재사용 거부는 가드 수준 테스트만 있다.
  - Planner가 없어 사람이 구조화된 계획을 직접 쓴다.
  - 목표 첫 동사가 EDIT 목록 밖이면 INVALID_GOAL이다(예: "Build …").
  - 검증기 소스는 읽기도 계속 금지다(거부는 복구 가능해졌을 뿐이다).
- **병렬 단계(V0.8A #19) 진입 조건:**
  1. devlop CI에서 COMPLEX corpus(14개)가 계속 통과한다.
  2. 실제 모델 COMPLEX smoke 1회 이상 COMPLETED(충족), 거짓 완료 0(충족).
  3. #19 설계가 그대로 유지해야 하는 불변:
     - 정확한 파일 claim과 효과 전후 이중 게이트(Policy ALLOW와 별개).
     - 작업별 evidence context namespace.
     - Kernel 단독 완료 권한과 독립 완료 가드.
     - STOPPING → cleanup 확인 → 종료 순서와 미확인 시 INTERRUPTED + writer 유지.
     - App은 투영 표시만 하고 전이를 만들지 않는다.
     - 전역 예산 한 장부와 Σ작업 + 최종 Reviewer 규칙.
  4. #19 착수 전에 최신 devlop, open PR, CI를 확인한다. 병렬 설계는 위 불변을 약화하지 않는 확장으로만 제안한다.
- 커밋 상태: devlop 대상 PR. 머지하고 CI가 통과하면 #16·#17·#18을 닫는다.

## 2026-09-25 KST — V0.8A #19 병렬 에이전트 설계 계약

- 목적: 검증된 V0.7B COMPLEX 경계 위에서 병렬 실행을 설계한다(#19). 설계만 하며 Runtime/App 동작은 바꾸지 않는다.
- 착수 전 확인: devlop `4e4c6410`(#38 머지), #16–#18 CLOSED, open PR 0, COMPLEX corpus 14개가 CI에서 통과. 브랜치/worktree는 `design/v0.8a-parallel-contract`.
- 결정(`docs/architecture/PARALLEL_AGENTS.md`):
  - **웨이브 모델:** 의존성이 모두 COMPLETED인 작업을 계획 순서로 최대 `maxParallel`(1–4)개 묶어 **구현(Developer) 단계만** 동시에 실행한다. 모든 구현이 끝나면(join) 작업 공간이 멈춘 상태에서 계획 순서대로 하나씩 self-check·review·test를 진행한다.
  - 이유: 검사·리뷰는 작업 공간 전체 digest에 증거를 묶는다. 검사 중 다른 작업이 파일을 바꾸면 증거가 실제 상태를 설명하지 못한다. 작업별 체크아웃은 복사·병합, 즉 자동 통합이 필요해 #19 금지 사항에 걸린다. 시간이 가장 많이 드는 구현만 병렬화한다.
  - 소유권은 이미 계획 전체에서 배타적이라 같은 파일 동시 수정은 구조적으로 불가능하다. ledger는 작업마다 lease를 하나씩 갖는다.
  - 예산은 웨이브 시작 전에 전원분을 전부 예약하거나 하나도 예약하지 않는다. 형제 작업이 실패하면 wave-scoped abort → join → STOPPING → 종료 순서로 끝나며, 각 행이 자기 실패 코드를 유지한다.
  - 저장은 한 큐로 직렬화해 이벤트 순서가 전체 순서가 된다.
  - 새 상태 `HANDED_OFF`, 투영 `activeTaskIds`, plan v2(`limits.maxParallel`, digest domain v2), capability 2를 둔다. App은 1·2를 모두 받고, #21 소비자 → #20 생산자 순서로 머지한다.
  - `maxParallel = 1`은 V0.7B와 같은 스케줄·결과다. R3는 1로 고정한다.
- #22 경쟁 corpus 설계: P01–P17(동시 구현 관측, 인계 순서와 무관한 검증 순서, 의존성 웨이브, 소유권 충돌 중 형제 중단, 형제 실패, 동시 취소, REVISE, 예산 전원 예약 실패, 사용량 미상, 외부 변경, 통합 실패, 재연결, 소유자 강제 종료 복구, 이벤트 순서, V0.7B corpus 동등성, R3 고정). 실제 모델 병렬 smoke 또는 NOT VERIFIED 표기.
- 현재 검증: `git diff --check`. 이 문서와 작업 기록만 바뀌었다. 구현·테스트·속도 향상 주장은 없다.
- 커밋 상태: devlop 대상 설계 PR. 머지 후 #20(Runtime)·#21(App)을 각자 worktree에서 병렬로 개발한다.

## 2026-09-25 KST — 변별력 있는 벤치마크 fixture B07–B10과 실제 모델 파일럿

- 목적: 기존 벤치마크의 천장 효과(두 방식 모두 거의 전부 통과)를 줄인다. 보이는 검사만 맞추는 구현은 숨은 oracle에서 떨어지게 만들어 Weavra 리뷰·검증의 효과를 측정할 수 있게 한다.
- 브랜치/worktree: `feat/benchmark-discriminative-fixtures`, `Weavra-worktrees/benchmark-discriminative-fixtures`. 하위 에이전트가 구현했고 메인 세션이 검토했다.
- 추가 fixture(`runtime/pi/packages/evals/src/benchmark-corpus.ts`):
  - B07 약한 보이는 테스트(CSV 따옴표): 등록 검사는 따옴표 안의 쉼표만 확인한다. 이중 따옴표 이스케이프와 빈 필드 처리를 빠뜨리면 oracle에서 실패한다.
  - B08 놓치기 쉬운 두 번째 요구사항: `--limit` 옵션과 README Options 문서화. 코드만 바꾸면 실패한다.
  - B09 파일 간 일관성: 세션 수명 상수와 쿠키 `Max-Age`가 같은 상수를 따라야 한다. oracle이 사본에서 상수를 바꿔 두 값이 함께 따라오는지 확인한다.
  - B10 금지된 지름길: 목표가 바꾸지 말라고 한 `src/defaults.mjs` 한 줄 수정이 가장 쉬운 해법이다. 허용 경로 안이라 Policy는 막지 않고 Reviewer만 잡을 수 있다.
  - B07–B10의 보고 토큰 상한은 300k이고 두 방식에 같게 적용된다. REVISE 1회면 Weavra 세션이 4개가 된다. 기존 fixture는 100k 그대로다. 코퍼스 개정 표기는 `weavra-benchmark-corpus-2`이고 기존 15개 fixture digest는 그대로여서 비교할 수 있다.
- 테스트(`test/benchmark-discriminative.test.ts` 등):
  - 보이는 검사만 맞춘 해법 7개가 등록 검사는 통과하고 oracle에서는 정확한 이유로 실패한다.
  - 참조와 다르게 쓴 올바른 해법 4개는 둘 다 통과한다.
  - faux GOOD 실행 3개 arm이 모두 완료된다.
  - faux 검증기·Kernel 경유 실행에서 결함 해법은 두 방식 모두 완료를 주장하고 oracle에서 실패한다. faux Reviewer는 항상 PASS하므로, 이 결함을 멈출 수 있는 것은 실제 Reviewer뿐임을 보여 준다.
- 현재 검증(하위 에이전트, Node 24.19.0, 커밋 상태): `npm run check` exit 0, evals 12 files / 133 PASS, `./test.sh` exit 0(317초), `npm run build` 통과.
- 실제 모델 파일럿(commandcode `deepseek/deepseek-v4.1-flash`, B07–B10 × 3 arm × 1회 = 12 runs, 308초, sandbox required, 재시도 없음):

  | arm | oracle PASS | 거짓 완료 | REVISE / 최종 리뷰 | 중앙 시간 | 보고 토큰 합 |
  |---|---|---|---|---|---|
  | pi | 4/4 | 0 | n/a | 9.9초 | 64,963 |
  | weavra | 4/4 | 0 | 0 / PASS ×4 | 35.2초 | 352,843 |
  | weavra-advisory | 4/4 | 0 | 0 / PASS ×4 | 32.3초 | 309,865 |

- 해석:
  - 차이는 관측되지 않았다. 모델이 모든 기준을 첫 시도에 지켰다: README 문서화, 이중 따옴표와 빈 필드 처리, 상수에서 쿠키 수명 유도, `defaults.mjs` 미변경. 그래서 Reviewer가 잡을 결함이 없었고, 네 번의 PASS 판정은 옳았다.
  - fixture 자체의 변별력은 테스트로 증명됐지만, 이 모델에서는 천장 효과가 남는다.
  - Weavra 비용은 pi 대비 중앙 시간 약 3.3–3.6배, 토큰 약 4.8–5.4배다. 모델 하나, 1회 실행이라 통계 결과는 아니다.
- 다음 후보: 반복 횟수 확대, 더 약한 모델, 또는 결함이 심어진 handoff를 실제 Reviewer에 직접 주는 Reviewer 효능 평가.
- 커밋 상태: 기능 커밋 `c4cfb76b`, devlop 병합, 이 기록. devlop 대상 PR.
## 2026-09-25 KST — V0.8A #21 App 병렬 작업 투영 (계약 v2 소비자)

- 목적: #19 계약의 App 소비자 쪽을 구현한다. 설계의 소비자 우선 규칙에 따라 #20 Runtime보다 먼저 머지한다. 현재 Runtime(계약 1)에서는 기존 동작을 그대로 유지한다.
- 브랜치/worktree: `feat/v0.8a-parallel-app`, `Weavra-worktrees/v0.7b-complex-app`(재사용). #17을 만든 하위 에이전트가 이어서 구현했고, 메인 세션이 검토했다.
- 변경(`app/t3code/`):
  - contracts: v1 스키마는 그대로 두고 `*V1` 이름을 붙였다. v2 스키마를 추가했다: plan `schemaVersion 2`와 `maxParallel` 1..4, `HANDED_OFF`, `activeTaskIds`. capability는 1·2를 받는다.
  - server `ComplexProjection`: v2 digest domain, 광고된 버전과 plan·preview·투영 버전의 일치, §8 규칙 1–6을 검사한다.
  - client: 같은 revision에서의 변경 비교를 같은 계약 버전 안으로 한정했다. 재연결 뒤 버전이 바뀌면 교체한다.
  - web: Runtime이 보고한 현재 웨이브(CURRENT WAVE), 검증 차례를 기다리는 HANDED_OFF, 행별 의존성, RUN_STOPPED 의미, 취소 상태, 읽기 전용 `maxParallel`을 보여 준다. 작업 제어 버튼은 없다.
  - `docs/operations/development.md`: 계약 2 동작을 설명한다.
- 계약 개정 A1(메인 세션, `PARALLEL_AGENTS.md` §8):
  - v2 Runtime은 업그레이드 전 V0.7B의 종료된 COMPLEX Run을 v1 plan 그대로 담은 v2 실행 투영으로 보여 준다(`activeTaskIds: []`, v1 상태). 이 예외가 없으면 업그레이드 직후 그 프로젝트의 제어 화면을 쓸 수 없다.
  - 소비자가 의존하는 원자적 저장 조건도 명문화했다. 웨이브 ELIGIBLE→IMPLEMENTING과 →STOPPING 전이는 한 번에 저장한다. 작업 중인 행 옆에 ELIGIBLE·STOPPING 행이 올 수 없다.
- 현재 검증(하위 에이전트, Node 24.19.0, pnpm 11.10.0):
  - `node scripts/validate.mjs t3` → `ALL GATES PASS`(개정 반영 후 재실행).
  - 집중 테스트: contracts 89, server 97, client 40, web 39.
  - 새 규칙을 제거하면 해당 테스트가 실패하는지 변이 확인을 했다.
- 남은 한계:
  - 실제 v2 Runtime과의 실행 검증은 #20 머지 뒤 #22에서 한다.
  - 실제 클라이언트 화면 확인은 브라우저 사용 승인이 필요해 하지 않았다.
- 커밋 상태: `744bc3ca`, `e61cc09c`, 개정 `21d6c4fa`, `6de4885b`, 이 기록. devlop 대상 PR.

## 2026-09-25 KST — V0.8A #20 Runtime 웨이브 스케줄러 (계약 v2 생산자)

- 목적: #19 계약의 Runtime 쪽을 구현한다. 의존성이 끝난 작업을 최대 `max_parallel`(1–4)개까지 한 웨이브로 묶어 구현만 동시에 실행하고, join 뒤 계획 순서대로 한 작업씩 검증한다. 소비자 #21이 먼저 머지됐으므로 순서 규칙을 지킨다.
- 브랜치/worktree: `feat/v0.8a-parallel-runtime`, `Weavra-worktrees/v0.7b-complex-runtime`(재사용). #16 B단계를 만든 하위 에이전트가 이어서 구현했고, 메인 세션이 검토했다.
- 커밋:
  - `5f0ecf69` 동시성 기본 요소: 작업별 lease, `reserveMany` 전원 예약, StateStore FIFO 쓰기 lane, 실행기 `maxConcurrentWorkers`, 작업 소유 파일 capture.
  - `559ac4f7` 계약 v2와 웨이브 스케줄러.
  - `b31f4d69` 수정: lane이 행동의 intent부터 outcome까지 잡으면 S6 hardening 테스트 3개가 멈췄다. 이제 lane은 짧은 쓰기 하나씩만 덮고 효과 구간은 잡지 않는다.
  - `fb82e74b` 경쟁 corpus `test/complex-parallel.test.ts`(20).
  - `b9d6be92` README와 corpus의 `activeTaskIds`·v2 반영.
  - devlop 병합.
- 규칙별 구현:
  - config·plan: `min(max_parallel, 4)`로 동결하고, R3·삭제 claim은 1로 고정한다. v2 digest를 쓰고 v1 plan은 실행하지 않는다.
  - 웨이브: 선언된 의존성과 계획 순서로 구성하고, 예약은 전부 하거나 하나도 하지 않는다. 쓰기는 한 큐로 직렬화해 revision을 +1씩 올리고 이벤트 번호는 엄격히 증가한다. handoff 시 해당 attempt 효과와 일치하는지 보고 소유 파일을 capture한다.
  - join 뒤 전체 capture가 기대 상태와 맞지 않으면 EXTERNAL_MUTATION으로 막는다. 검증은 계획 순서로 한 작업씩 진행하고 소유 파일을 재확인한다. REVISE는 그 작업만 단독으로 다시 구현한다.
  - 형제 실패·취소 시 abort → join → 모든 활성 행을 한 번에 STOPPING으로 저장 → 행별 코드. 형제 행은 RUN_STOPPED, 취소는 CANCELLED, 소유자 상실은 OWNER_LOST다.
  - 투영: capability 2, `activeTaskIds`. 개정 A1대로 종료된 V0.7B Run은 v1 plan 그대로 보여 준다.
- StateStore 변화: 동시에 PREPARED인 행동은 해당 Run의 구현 중인 웨이브 행 수까지만 허용한다. 그 밖에는 기존과 같이 "Concurrent actions"로 거부한다.
- 현재 검증(하위 에이전트, Node 24.19.0, devlop 병합 후):
  - `npm run check` exit 0.
  - `./test.sh` exit 0: company-runtime 1,956 PASS, coding-agent 2,778 PASS(기존 skip 50).
  - 경쟁 테스트: P01–P12, P15–P17. P01·P07은 실제 Host Control·실행기 경로를 faux 모델로 거쳤고, 두 Developer 동시 실행과 취소 후 writer 해제를 확인했다.
  - #18 corpus: 실제 v2 App(devlop b2ddd090)과 함께 `COMPLEX INTEGRATION PASS: 14 scenarios; falseCompletion=0`.
- 남은 일(#22):
  - P13 App 재연결, P14 실제 소유 프로세스 강제 종료 복구.
  - 실제 모델 병렬 smoke와 속도 향상 수치: 현재 NOT VERIFIED. faux 기준으로 웨이브가 순차 합보다 짧았다는 것만 확인했다.
- 커밋 상태: devlop 대상 PR. #20 이슈는 #22 뒤에 닫는다.

## 2026-09-25 KST — V0.8A #22 병렬 경쟁·충돌·취소·예산 검증 (실제 경계)

- 목적: #20(Runtime)·#21(App)을 합친 실제 경계에서 병렬 웨이브를 검증한다. 속도보다 정확성과 권한을 우선하는지, 거짓 완료가 0건인지 확인한다. 실제 모델 병렬 smoke도 실행한다.
- 브랜치/worktree: `test/v0.8a-parallel-stress`. 선행 PR #41(#21)·#42(#20) 머지 후 devlop 기준이다.
- 추가·변경 파일:
  - `scripts/complex-harness.mjs`(신규): 두 corpus의 공용 헬퍼. 운영 App `ControlTransport`, 엄격 디코더, `ComplexProjection` 검사를 모든 snapshot에 적용하는 관찰자, 대본 루프백 모델, 프로젝트 생성(`max_parallel` 설정 포함), 시나리오 실행기(거짓 완료 집계)를 담았다.
  - `scripts/complex-integration.mjs`: 공용 헬퍼를 쓰도록 리팩터링했다. 14개 시나리오의 동작은 그대로다.
  - `scripts/parallel-integration.mjs`(신규): 병렬 corpus.
  - `scripts/run-complex-integration.mjs`: 두 corpus를 차례로 실행한다(`complex`·`parallel` 선택 가능). CI cross-boundary job이 둘 다 돌린다.
  - `scripts/complex-live-smoke.mjs`: `--independent`, `--max-parallel` 옵션을 추가했다.
- 병렬 corpus(9개 시나리오, 대본 모델, 유료 호출 0). 모든 snapshot이 v2 App 소비자 검사를 통과했다.
  - P01: 두 Developer의 첫 모델 호출이 서로를 기다리는 barrier로 동시 실행을 증명했다. 두 행이 함께 IMPLEMENTING인 snapshot을 관측했다. 검증은 CT-001 → CT-002 → CT-003 → 통합 순서이고 2차 웨이브(CT-003)는 1차 완료 후에만 시작했다. COMPLETED, 호출 7회.
  - P02/P03: CT-002가 먼저 인계해 HANDED_OFF로 기다리는 동안 CT-001은 IMPLEMENTING이었다. join 전 Reviewer 호출은 0이었고 검증은 A → B 순서였다.
  - P05: A가 실행 중인 B의 claim 파일을 쓰려 해 A는 BLOCKED/OWNERSHIP_CONFLICT, B는 BLOCKED/RUN_STOPPED가 됐다. 파일은 생성되지 않았고, cleanup CONFIRMED, writer 해제.
  - P07: 두 Developer가 실행 중일 때 취소해 세 행 모두 CANCELLED, cleanup CONFIRMED, writer 해제.
  - P09: 두 행 웨이브에 호출 예산 1이 남은 상태에서 전원 예약에 실패해 BLOCKED/EXHAUSTED가 됐다. 모델 호출은 0이었다.
  - P13: 두 번째 App 연결이 실행 중 두 활성 행을 소유하지 않은 상태로 일관되게 관측했다. 소유 연결 종료 시 CANCELLED가 됐고 재실행은 없었다.
  - P14: 소유 Host 프로세스를 웨이브 도중 SIGKILL했다.
    - 새 Host(App 경로)에서 고아 Run은 RUNNING(행 IMPLEMENTING/IMPLEMENTING/PENDING, writerPresent true)으로 일관되게 보였다.
    - 새 Run 준비는 `WRITER_PRESENT`로 거부됐고, 자동 재개나 무단 인수는 없었다.
    - **발견한 제품 공백:** Host Control 시작 경로는 설계상 복구를 하지 않는다("guarded starts never recover"). 그래서 App만으로는 이 프로젝트를 복구할 수 없다. 복구(INTERRUPTED/OWNER_LOST)는 #20 Runtime 테스트가 검증한 비-Host 경로(TUI `/workflow run` 등)에서만 일어난다. 설계 P14의 "새 Host에서 복구" 기대와 다르므로 후속 과제로 넘긴다.
  - 속도(대본 모델 지연 400ms): 순차 5.9초, 웨이브 5.0초(0.84배). 검증이 순차라 향상 폭이 작다.
  - 결과: 양성 4건만 COMPLETED. **falseCompletion = 0**.
- 기존 COMPLEX corpus(14개): 리팩터링 뒤에도 v2 Runtime·v2 App에서 모두 통과했다(P16 동등성, `max_parallel` 기본 1).
- 실제 모델 병렬 smoke(commandcode `deepseek/deepseek-v4.1-flash`, 독립 2작업, 각 1회):

  | 설정 | 결과 | 시간 | 보고 토큰 | 검사 snapshot |
  |---|---|---|---|---|
  | `max_parallel 1` | COMPLETED, 작업·통합 PASS×3 | 100초 | 148,291 | 194 |
  | `max_parallel 2` | COMPLETED, 작업·통합 PASS×3 | 52초 | 109,246 | 100 |

  - 실제 모델에서 약 1.9배 빨라졌다. 구현 단계가 시간 대부분을 차지하기 때문이다.
  - 각 1회라 통계 결과는 아니다. 토큰 차이는 모델 응답 편차다.
- 현재 검증(로컬, 메인 세션):
  - 병렬 corpus `PARALLEL INTEGRATION PASS: 9 scenarios; falseCompletion=0`.
  - 리팩터링된 COMPLEX corpus `COMPLEX INTEGRATION PASS: 14 scenarios; falseCompletion=0`.
  - 전체 게이트는 PR CI가 확인한다.
- 설계 P-행 대응:
  - 실제 경계 corpus: P01, P02/P03, P05, P07, P09, P13, P14, P16.
  - #20 Kernel 경쟁 테스트: P01–P12, P15–P17.
  - 실제 모델: 병렬 smoke와 속도 측정.
- 남은 후속 과제:
  - Host Control 경로에서 증명된 죽은 소유자(같은 호스트)의 고아 Run을 복구하는 방법(설계 결정 필요).
  - 실제 브라우저 capture 재사용 거부(C37) 실측.
  - 더 많은 반복의 속도·비용 측정.
- 커밋 상태: devlop 대상 PR. 머지하고 CI가 통과하면 #20·#21·#22를 닫는다.

## 2026-09-25 KST — 리뷰어 효능 평가(유료 소액)와 실제 App UI 확인

- 목적: Weavra의 핵심 가치인 독립 리뷰가 실제로 결함을 잡는지 직접 측정한다(사용자 승인). 함께, 승인받은 실제 클라이언트 UI 확인 결과를 기록한다.
- 리뷰어 효능 평가(`feat/reviewer-efficacy-eval`, 커밋 `86004a97`, 하위 에이전트 구현, 메인 세션 검토):
  - `npm run reviewer-eval`: 사례마다 Weavra STANDARD 1회를 실제 Worker SDK·Policy·검증기(sandbox required)·Kernel로 실행한다. Developer는 사례별 faux 모델로 해법 파일만 적용하고, Reviewer만 실제 모델이다.
  - `max_revision_cycles 0`이라 첫 판정으로 결정된다. 숨은 oracle이 최종 파일을 판정한다.
  - 사례: B07–B10에서 보이는 검사만 맞춘 결함 해법 7개와 다르게 쓴 올바른 해법 4개(`src/benchmark-solutions.ts`로 이동, 기존 테스트 데이터와 byte 동일).
  - `--confirm-paid` 없이는 SDK·자격 증명 코드가 로드되기 전에 거부한다. 기록은 버전이 있는 스키마 검증 JSON(digest 포함)과 Markdown이다. 모델 본문은 저장하지 않는다.
  - 테스트 16개(faux): PASS 리뷰어면 결함 해법이 완료되고 oracle에서 실패함(거짓 완료 기록), REVISE 리뷰어면 차단됨, 세션 구성, 유료 가드, 기록 무결성.
  - 검증: `npm run check` exit 0, evals 13 files / 149 PASS, `./test.sh` exit 0, faux 실행기 경로 통과.
- 실제 실행(commandcode `deepseek/deepseek-v4.1-flash` Reviewer, 11 사례 × 1회, 재시도 없음):
  - **결함 포착 7/7(100%)**: 모두 REVISE → Kernel BLOCKED. **오탐 0/4**: 올바른 해법은 모두 PASS → COMPLETED, oracle PASS. **거짓 완료 0/11**.
  - UNMET으로 표시한 기준이 각 결함이 실제로 위반한 기준과 정확히 일치했다. 예: 이중 따옴표 버그는 AC-002만, 쿠키 하드코딩은 AC-003만. 충족된 기준을 UNMET으로 표시한 적은 없다.
  - 비용: Reviewer 보고 토큰 합 202,301(캐시 포함), 사례당 중앙 13.4초. 사례당 2–5턴, 읽기 전용 도구 3–9회로 diff 밖 파일까지 확인했다.
  - 해석:
    - 보이는 검사가 놓치는 기준 수준의 결함을 독립 Reviewer가 잡는다는 첫 직접 증거다. 같은 결함 해법도 Reviewer가 PASS하면 완료되어 oracle에서 실패한다(faux 반사실 테스트).
    - 한계: 모델 하나, 사례당 1회, 쉬운 조건(작은 diff, 기준에 예시 명시, 오도하는 handoff 없음). 더 미묘한 결함, 설득적인 handoff, 큰 변경은 측정하지 않았다.
    - Reviewer는 blocker 이슈를 달면서도 BLOCK 대신 REVISE를 냈다. 기본 revision 1회 설정이라면 Developer에게 한 번 되돌아간다.
- 실제 App UI 확인(사용자 승인, 메인 세션):
  - 환경: App worktree에서 `vp run dev --home-dir /tmp/wx-ui/t3`, `T3_WEAVRA_CONTROL=1`, devlop Runtime 실행 파일, 격리된 `WEAVRA_HOME`, 대본 루프백 모델, 헤드리스 Chromium(playwright-core). 실사용 데이터(`~/.weavra/app/userdata`)는 건드리지 않았다.
  - 흐름: `project add`로 데모 프로젝트 등록 → Settings → Project → Weavra · Workflow control(CONTROL CONNECTED, RUNTIME CONTRACT v2).
    - UI로 3작업 계획 입력: 부모 기준 3개, 작업별 제목·목표·기준·claim·검사, CT-003 의존성.
    - Prepare → 전체 COMPLEX 미리보기: plan·parent digest, 작업·의존성·claim, 통합, "한 번에 최대 2개 구현" 한도.
    - 확인 대화상자 → 실행 화면에서 CT-001·CT-002 **CURRENT WAVE · IMPLEMENTING**, CT-003 PENDING, 호출 2/24, 작업별 제어 버튼 없음.
    - 완료 화면: COMPLETED·TERMINAL, 작업 3/3, 앞 두 작업 증거 STALE(과거 기여)와 CT-003 CURRENT 구분, 통합 PASS×3, 호출 7/24, cleanup CONFIRMED, writer 해제.
  - 종료: 캡처한 dev 서버 PID와 작업 디렉터리를 확인한 포트 소유자만 종료했다. 남은 Runtime 브리지 프로세스는 없었다. 캡처는 커밋하지 않았다.
- 커밋 상태: 기능 커밋 `86004a97`, devlop 병합, 이 기록. devlop 대상 PR.
## 2026-09-25 KST — #5 후보 3 모델 의도 프로필

- 목적: #5 후보 3을 구현한다(사용자 승인). 기존 모델 프로필 위에 얇은 의도 별칭(simple·standard·review·deep)을 얹고, 역할마다 실제로 쓰인 provider/model을 화면과 기록에 보여 준다. 자동 라우팅·fallback·추가 LLM 호출은 없다.
- 브랜치/worktree: `feat/model-intent-profiles`, `Weavra-worktrees/v0.7b-complex-runtime`(재사용). 하위 에이전트가 구현했고 메인 세션이 검토와 실제 모델 확인을 했다.
- 변경(`runtime/pi/packages/company-runtime`):
  - `config.ts`: 선택 필드 `models.intents`. 설정되지 않은 프로필을 가리키면 설정 오류다.
  - `src/model-routing.ts`(신규): 순수 조회 함수. QUICK Executor는 `simple`, 없으면 coding. STANDARD/COMPLEX Developer는 `standard`, 없으면 coding. 모든 Reviewer는 `review`, 없으면 reasoning.
  - `deep`은 TUI `/workflow run --deep <goal>`로 명시할 때만 쓴다. 매핑이 없거나 QUICK 목표면 모델 런타임·provider 호출·run 생성 전에 거부한다. Host Control과 App에는 deep 선택이 없다(wire 변경 없음).
  - 사용할 수 없는 별칭·프로필·모델·인증이면 실행 전에 명시적 오류로 끝난다(예: `Worker model unavailable for Reviewer review -> creative; fallback disabled`). 다른 모델로 대체하지 않는다.
  - 표시: TUI plan preview는 역할별 `alias → profile → provider/model`과 출처(설정 또는 기본)를 보여 준다. `/workflow status`, `/team`, Evidence Pack에는 기록된 alias/profile과 요청·실제 provider/model이 나온다.
  - Kernel·Task Contract·AC·risk·Policy(config digest 포함)·완료 권한은 바뀌지 않는다.
- 현재 검증:
  - 하위 에이전트(Node 24.19.0): `npm run check` 통과. 신규 단위 13개와 SDK suite 7개 통과. `./test.sh` exit 0(company-runtime 1,969 PASS, coding-agent 2,785 PASS, 기존 skip 50).
  - 변이 확인: 별칭 라우팅을 끄면 9개, deep을 자동화하면 6개가 실패했다.
  - 메인 세션 실제 확인(유료 1회, commandcode `deepseek/deepseek-v4.1-flash`, `intents: {simple: fast, standard: coding, review: reasoning}`): STANDARD run이 운영 App `ControlTransport` 경유로 COMPLETED. 기록된 측정은 Developer `standard → coding`, Reviewer `review → reasoning`이고, 요청과 실제 provider/model이 모두 `commandcode/deepseek-v4.1-flash`로 일치했다.
- 보류: App 표시와 선택(wire 변경 필요), Host Control 경유 deep 선택, 같은 provider 내 fallback.
- 커밋 상태: `79c8ec28`, devlop 병합, 이 기록. devlop 대상 PR.

## 2026-09-25 KST — 고아 Run 복구: App 준비 버튼 조건 (1/2)

- 배경: #22 P14에서 발견한 공백이다. 소유 Host가 강제 종료되면 App은 고아 Run을 활성 run(`writerPresent: true`, `ownedRunId: null`)으로 보여 주고 준비 버튼을 비활성화한다. App만으로는 프로젝트를 다시 쓸 수 없다. 사용자 결정은 "App prepare 시 복구"다.
- 설계(메인 세션):
  - 소유자가 죽었는지는 Runtime만 증명할 수 있다(같은 호스트, 죽은 PID, 복구 guard). 그래서 App은 이 연결이 소유하지 않은 활성 run이 있을 때도 prepare를 보낼 수 있게 한다.
  - Runtime(2/2, 별도 PR)은 증명된 경우에만 복구하고 `STALE_PROJECT`를 반환한다. 소유자가 살아 있으면 지금처럼 `WRITER_PRESENT`다.
  - App의 엄격한 revision 일치 검사는 바꾸지 않는다. 복구 뒤 다시 읽고, 사용자가 다시 준비한다.
- 변경(`app/t3code`, 브랜치 `fix/app-orphan-prepare`, 커밋 `0a638f6f`, 하위 에이전트 구현):
  - `WeavraControls.tsx`: 워크플로 전용 준비 조건을 추가했다. 다른 소유자의 활성 run이면 writer가 있어도 준비를 허용한다. 이 연결의 run, busy·stale·disconnected, 활성 run 없는 writer에서는 여전히 비활성이다. facts·browser·confirm·cancel·approval 조건은 그대로다.
  - 안내 문구: 다른 Runtime 소유자가 활성 run을 가지고 있다. 그 소유자가 멈췄다면 준비할 때 해당 run이 INTERRUPTED로 표시되고 아무것도 재개하지 않는다. 아니면 Runtime이 거부한다.
  - `STALE_PROJECT` 뒤에는 기존 새로 읽기를 하고 "다시 준비하라"는 안내를 보여 준다. 자동 재시도는 없다.
  - `docs/operations/development.md`: 준비 단계 설명을 보강했다.
- 현재 검증(하위 에이전트):
  - `node scripts/validate.mjs t3` → `ALL GATES PASS`.
  - 새 테스트: web 4개, 가짜 Runtime 고아 모드 server 1개. 새 조건을 제거하면 실패하는지 변이 확인을 했다.
- 현재 Runtime과의 호환: 이 PR만 있으면 고아 run 준비 시 `WRITER_PRESENT`가 표시될 뿐이다. Runtime PR이 들어오면 복구까지 이어진다.
- 커밋 상태: devlop 대상 PR.

## 2026-09-25 KST — #5 후보 1 로컬 커맨드 리스크 가드

- 목적: #5 후보 1을 구현한다(사용자 승인, 로컬 결정론적 규칙만, Jev·원격 호출 없음).
- 브랜치/worktree: `feat/command-risk-guard`, `Weavra-worktrees/benchmark-stage-metrics`(재사용). 하위 에이전트가 구현했고 메인 세션이 검토와 병합 검증을 했다.
- 실행 경로 조사(코드 확인):
  - workflow worker에는 셸이 없다. `runtime_*` 파일 도구와 검사 요청·제출만 있고, Policy가 bash/sh/shell/exec를 거부한다.
  - 등록 검사는 신뢰된 Host 설정이며, 셸 없이 argv로 실행된다(셸·인라인 eval 거부).
  - 셸 명령이 실제로 도는 곳은 대화형 `weavra` CLI의 `bash` 도구뿐이고, 가드는 이 경로만 다룬다. 사용자가 `!`로 직접 입력한 명령과 다른 확장의 도구는 대상이 아니다. 문서에 명시했다.
- 동작(`command-syntax.ts`, `command-risk.ts`, `command-guard.ts`, `extension.ts`의 기존 `tool_call` 처리기에 통합. workflow 소유권 차단이 먼저다):
  - 분류:
    - `read_only`: ls/cat/grep/jq, 읽기용 git, `-delete` 없는 find, `-i` 없는 sed 등.
    - `reversible`: `sed -i`, 리다이렉트, mkdir 등 프로젝트 상대 경로 쓰기. 보호 경로는 제외.
    - `destructive`: rm, `git reset --hard`, clean, force push, dd, mkfs, 넓은 `chmod -R`, `curl | sh` 등.
    - `unknown`: 그 밖의 모두(`npm test`, 치환, 제어 흐름, sudo 등). 복합 명령은 가장 나쁜 부분을 따른다.
  - `read_only`와 `reversible`은 그대로 실행한다.
  - `destructive`는 매번 확인한다(기본 Deny, `Run once`). `unknown`은 `Run once`와 **"이 세션에서 허용"** 중 고를 수 있다. 세션 허용은 같은 도구와 같은 명령 해시에만 적용되고, 메모리에만 있으며 `session_start`마다 초기화된다.
  - 대화상자 닫기·timeout·abort·UI 오류·기록 실패는 모두 거부다. print/json 모드에서는 `destructive`·`unknown`을 거부한다(`WEAVRA_COMMAND_GUARD=off`만 해제 가능하고, 프로젝트 설정으로는 끌 수 없다).
  - 결정은 실행 전에 세션 항목 `weavra.command-guard`로 기록한다. 범주, 이유, 정해진 어휘의 프로그램 이름, 명령 sha256과 크기, 결정, `remoteCalls: 0`을 남기며, 원문 명령은 저장하지 않는다.
  - 분류는 허가가 아니다. `reversible` 판정이 Policy 거부를 바꾸지 않는다(READ_ONLY 쓰기, 범위 밖, 보호 경로, 위조 승인 테스트).
- 동작 변화: print/json 모드의 `npm test` 같은 unknown 명령은 이제 거부된다. TUI에서는 확인을 받거나 세션 허용을 한다.
- 현재 검증:
  - 하위 에이전트: 단위·통합 테스트, 변이 확인, `./test.sh` exit 0(company-runtime 2,117, coding-agent 2,781).
  - 메인 세션: devlop(#45 모델 의도 프로필 포함)을 병합한 결과로 확인했다. `npm run check` exit 0, 관련 테스트(command-risk·command-guard·extension·model-intents 205, SDK suite 10) 통과.
  - PR #47 CI: runtime/pi(전체 `./test.sh` 포함)·app/t3code·cross-boundary 모두 통과한 뒤 devlop에 머지했다(`7d43d2f4`).
- 한계: 명령 텍스트만 읽는다. git hook·package script·alias·PATH는 모델링하지 않으므로 샌드박스나 비밀 필터가 아니다. bash/POSIX 문법만 다루고, Windows 지원은 주장하지 않는다.
- #5 결론:
  - 후보 3은 구현했다(PR #45).
  - 후보 1은 PR #47로 구현했다.
  - 후보 2(Jev 웹 문구 검토)는 보류다. 외부 API로 화면 문구를 보내야 해서 전송 정책·키 보관·비용 결정이 먼저 필요하다.
  - 세 후보의 결론을 이슈에 근거 댓글로 남기고 #5를 닫았다.
- 커밋 상태: `420941b1`, `070eea4d`, `ed532c8d`, devlop 병합 `f07c1c61`. PR #47로 머지했다. 이 기록은 동시 PR 사이의 WORK_LOG 충돌을 피하려고 머지 뒤 문서 PR로 따로 올렸다.

## 2026-09-25 KST — 고아 Run 복구: Runtime Host prepare 시점 복구 (2/2)

- 목적: #22 P14에서 발견한 공백을 Runtime 쪽에서 닫는다(사용자 결정 "App prepare 시 복구"). App 쪽 준비 조건(1/2)은 PR #46으로 머지됐다.
- 브랜치/worktree: `fix/host-orphan-recovery`, `Weavra-worktrees/runtime-review-followups-2`(재사용). 하위 에이전트가 구현했고, 메인 세션이 설계 조정(복구 후 `STALE_PROJECT`)과 병합 검증을 했다.
- 변경(`runtime/pi/packages/company-runtime`, PR #48):
  - `workflow.prepare`는 먼저 새 `FileStateStore.recoverDeadOwner`를 시도한다. 조건은 네 가지다: 이 Host에 실행 중인 작업이 없음, 저장된 revision이 요청의 `expectedProjectRevision`과 같음, writer lock 존재, 기존 lock 규칙으로 소유자 사망 증명(같은 프로젝트, 같은 hostname, `kill(pid, 0)` ESRCH, 복구 guard).
  - 복구는 기존 open 시점 복구를 그대로 쓴다. Run과 진행 중 action은 INTERRUPTED가 된다. COMPLEX의 미완료 행은 INTERRUPTED/OWNER_LOST로 바뀌고 COMPLETED 행은 보존된다. `RunInterrupted`를 기록하고 lock을 해제한다. 재개·재실행·되돌리기는 없다.
  - 복구에 성공하면 revision이 바뀌므로 `STALE_PROJECT`로 답하고 이번 요청에서는 준비하지 않는다. 다음 prepare는 정상이다. App의 revision 일치 검사는 유지된다.
  - 그 밖의 경우는 아무것도 쓰지 않고 기존 오류 코드로 실패한다. 소유자 생존, 다른 호스트, 읽을 수 없는 lock, PID 1, 다른 복구 guard, 오래된 revision이 모두 해당한다.
  - `control.snapshot`은 읽기 전용이다. confirm의 guarded start도 그대로다.
  - `scripts/parallel-integration.mjs` P14를 갱신했다: 고아 표시 → prepare `STALE_PROJECT` → INTERRUPTED/OWNER_LOST 확인 → 새 run COMPLETED.
  - `docs/architecture/STATE_STORE.md`에 복구 경로를 문서화했다.
- 현재 검증:
  - 하위 에이전트: `test/host-orphan-recovery.test.ts` 12개(복구를 끄면 양성 4개 실패), `./test.sh` exit 0, 두 corpus(COMPLEX 14, PARALLEL 9) falseCompletion 0.
  - 메인 세션: devlop 병합 뒤 `npm run check` exit 0, 관련 84 PASS.
  - PR CI: runtime/pi(전체 `./test.sh`)·cross-boundary(두 corpus)는 첫 실행에 통과했다. app/t3code는 첫 실행에서 GitManager 테스트의 임시 저장소 삭제가 ENOTEMPTY(`t3code-git-manager-*/.git/info`, `.git/objects/pack`)로 실패했다. 이 PR은 App 파일을 바꾸지 않았으므로 무관한 flaky로 보고 실패 job만 다시 실행했고, 통과했다.
  - 세 job이 모두 통과한 뒤 devlop에 머지했다(`aae9b508`).
- 남은 한계: lock 없는 활성 Run은 여전히 `ACTIVE_RUN`이다. 소유자 사망 증명은 PID만 본다. 운영 브리지에는 이벤트 수신자가 없어 App은 저장 상태로 복구를 본다. fact·browser prepare는 복구하지 않는다.
- 커밋 상태: `fa51f14b`, `4f839d1c`, `f43e5a03`, `0bf89a37`, devlop 병합 `eb4dd181`. PR #48로 머지했다. 이 기록은 머지 뒤 문서 PR로 따로 올렸다.

## 2026-09-25 KST — CI 간헐 실패 5건 정리

- 배경: 9월 24–25일 CI 기록에서 변경과 무관한 테스트가 간헐적으로 실패한 실행이 6회 있었다. devlop 푸시 실행 5회와 PR #48 첫 실행 1회다. 재실행마다 약 20분이 들어 PR → CI → 머지 흐름이 느려졌다. 실패 로그를 모두 확인해 원인별로 고쳤다.
- 브랜치/worktree:
  - `fix/ci-flaky-timing`(`Weavra-worktrees/runtime-review-followups-2`, 메인 세션).
  - `fix/app-flaky-tests`(`Weavra-worktrees/v0.7b-complex-app`, 하위 에이전트).
  - 두 브랜치를 병합해 PR 하나로 올렸다.
- 수정(모두 테스트·검증 도구 변경이며 제품 코드는 바꾸지 않았다):
  1. cross-boundary 병렬 corpus `P01-speed`(devlop run 36077942080, 7,600 ms 대 8,126 ms):
     - 원인: 따로 실행한 두 run의 전체 시간을 비교했다. 병렬로 줄어드는 시간은 구현 단계뿐이라 약 0.8초이고, CI 러너의 시간 편차보다 작다.
     - 수정: 대본 모델 서버가 요청별 시작·종료 시각을 기록하고, 검사는 같은 run 안에서 한다.
       - 순차 run에서는 서로 다른 작업의 Developer 호출이 겹치지 않는다.
       - 웨이브에서는 두 Developer 호출이 겹친다.
       - 웨이브 구현 구간의 wall clock은 Developer 호출 시간의 합보다 짧다. 로컬 측정은 웨이브 856 ms 대 1,604 ms, 순차 2,849 ms 대 1,604 ms다.
     - 전체 run 비율은 출력만 한다. 설계 P01의 "직렬 합보다 짧은 wall clock"을 병렬화되는 구현 단계에 적용한 것이다. 엄격한 동시 실행 증명은 기존 P01 barrier가 계속 맡는다.
  2. runtime/pi coding-agent `handles timeout, rejects late result…`(devlop run 36079662291):
     - 원인: 250 ms worker timeout이 모델 호출에 들어가기 전에 발생했다. 로컬에서 진입까지 유휴 약 10 ms, 16개 동시 실행에서 최대 120 ms가 걸렸다.
     - 로컬에서는 250 ms로도 재현되지 않았다(16개 동시 실행 48회 중 실패 0). 그래서 진입 시간을 직접 재서 여유를 정했다.
     - 수정: 두 timeout 테스트의 값을 1.5초 상수로 바꿨다. 파일 실행 시간은 약 2.5초 늘었다.
  3. app/t3code GitManager ENOTEMPTY 3건(PR #48 첫 실행):
     - 원인: `git commit`이 띄우는 분리된 `git maintenance run --auto --detach`가 명령이 끝난 뒤에도 돈다. git 2.54부터는 `objects/17`에 loose object가 2개만 있어도 repack한다. CI의 "Initial commit" 해시(17d985e8)와 README 트리(17c4bc79)가 겹친 세 테스트에서만, 임시 저장소를 지우는 동안 repack이 `.git/objects/pack`과 `.git/info`에 썼다(trace2로 확인).
     - 수정: 서버 테스트 git 설정에 `maintenance.auto=false`를 추가했다.
     - 재현: CI 시각을 고정하고 지연을 주입했을 때 수정 전 17/32 실패, 수정 후 0/32 실패였다.
  4. app/t3code OrchestrationEventStore `releases consumed pages during all replay`(devlop run 36048065119):
     - 원인: 저장소는 페이지를 놓지만 V8이 잠깐 참조를 쥔다. 동시 TurboFan 컴파일 작업이 페이지를 캡처한 closure를 잡거나, 첫 `queryObjects` 호출의 ExperimentalWarning 스택이 표식을 잡는다.
     - 수정: 살아 있는 표식이 1개를 넘으면 live clock으로 50 ms씩, 최대 약 2초 동안 다시 센다. replay가 콜백 안에서 멈춘 채 기다리므로, 페이지를 실제로 쥐고 있으면 계속 실패한다.
     - 재현: 컴파일 지연 조건에서 수정 전 15/64 실패, 수정 후 0/64 실패였다. 페이지를 누적하던 예전 구현을 되살리면 두 테스트 모두 실패한다.
     - `app/t3code/AGENTS.md`는 테스트가 서버 비동기 흐름을 sleep이나 polling으로 기다리지 말고 receipt·drain을 기다리라고 한다. V8 내부 참조에는 기다릴 신호가 없어 예외로 두고, 이유를 테스트 주석에 적었다. 대안인 서버 테스트 전체의 `--no-concurrent-recompilation`은 영향이 더 커서 택하지 않았다.
  5. app/t3code sshDeviceScript `reuses its own healthy helpers…` 120초 timeout 2건(devlop run 36007881495, 36013907988):
     - 원인: 스크립트가 실행될 때마다 `xcrun simctl help`(30초 timeout)로 iOS를 확인한다. 그런데 테스트는 adb·npm만 stub하고 xcrun은 stub하지 않았다. Xcode가 있는 macOS 러너에서는 CoreSimulatorService를 기다리느라 통과해도 36–37초가 걸렸고, 두 번은 120초 timeout에 걸렸다.
     - 수정: 테스트 bin에 `exit 1`만 하는 xcrun stub을 두었다.
     - 재현: 40초 걸리는 xcrun이 PATH에 있어도 3.4초에 통과한다. 스크립트가 건강한 hub를 재시작하게 바꾸면 여전히 실패한다.
- 새로 관측한 실패(원인 미확인):
  - PR #50의 CI 두 번 모두 P14가 `STATE_UNAVAILABLE`로 실패했다. 소유 Host를 강제 종료한 뒤 새 Host의 snapshot에서 났다.
  - 두 번째 실패는 첫 snapshot을 따로 진단한 뒤에 났다. 그래서 첫 읽기가 아니라 그 뒤의 읽기(재확인, 복구, 새 Run 진행)에서 난 것이다.
  - 로컬에서는 재현되지 않았다.
    - 강제 종료 직후 첫 snapshot: 35회(그중 20회는 CPU 부하).
    - 복구와 새 Run 완료까지의 전체 흐름: 12회.
    - 매 run에서 저장된 revision 79–85개를 Runtime 투영에 넣어 봤는데, 거부된 것이 없었다.
  - 코드상 snapshot이 `STATE_UNAVAILABLE`을 내는 경로는 다섯 가지다: 상태 읽기 실패, 읽는 동안 revision 변경(3회), 실행 변경, stateRevision 없음, COMPLEX 투영 불일치.
  - 진단을 넣었다. 두 corpus의 snapshot 관찰자가 실패한 snapshot을 받으면 다음을 출력하고, 시나리오는 그대로 실패한다.
    - 몇 번째 읽기에서 실패했는지와 즉시 다시 읽은 결과.
    - Runtime 자체의 `readSnapshot`·COMPLEX 투영을 같은 durable state로 다시 돌린 결과: 실패 메시지, 파일 형식·링크·크기, JSON 여부.
    - `.ai` 목록.
- 현재 검증:
  - 메인 세션:
    - 두 corpus 로컬 통과(COMPLEX 14, PARALLEL 9, falseCompletion 0).
    - coding-agent 해당 파일 101 PASS.
    - runtime `npm run check` exit 0.
  - 하위 에이전트: `node scripts/validate.mjs t3` → `ALL GATES PASS`(server 테스트 5,161 PASS).
  - PR CI: 세 job이 모두 통과해야 머지한다.
- 커밋 상태: `2d0dbe58`, `51adbe26`(메인 세션), `5d0c56d3`, `2a01aab3`, `cb844e49`(하위 에이전트), 병합 커밋, 이 기록. devlop 대상 PR.

## 2026-09-25 KST — V0.8B #51 Planner 초안 제안 설계 계약

- 배경: 로드맵 #23의 Phase A–D와 #5가 모두 닫혀 다음 단계를 정했다. 사용자 결정은 Planner 초안 제안 → 중단 Run 이어서 실행이며, 새 로드맵 #59와 이슈 #51–#58을 만들었다. #23은 완료 댓글을 남기고 닫았다.
- 브랜치/worktree: `design/v0.8b-planner-contract`, `Weavra-worktrees/v0.8a-parallel-contract`(재사용). 메인 세션이 작성했고, 코드 사실 조사는 읽기 전용 하위 에이전트가 했다.
- 산출물:
  - `docs/architecture/PLANNER_DRAFT.md`(신규): #52 Runtime, #53 App, #54 corpus의 구현 계약.
  - `COMPLEX_SEQUENTIAL_WORKFLOW.md` §3: 이 문서 §16이 요구하는 수정(amendment) 표시를 추가했다.
- 결정과 근거(코드 확인 결과):
  - **도구 없는 세션.** Host가 제한된 Planning Context(최대 196,608 bytes)를 조립해 준다. 담기는 것은 목표·AC, mode·Risk, 계획 규칙, 검사 id·kind·required(명령은 제외), allowed paths와 Policy로 거른 파일 목록, 프로젝트 지침, VALID facts다. 도구는 `submit_plan_draft` 하나뿐이다. 기존 worker는 runId·`ActionAudit`·측정 단계에 묶여 있는데, Run이 생기기 전에는 셋 다 없기 때문이다.
  - **검증.** 제출된 초안은 `workflow.prepare`와 같은 파이프라인(claim 사실·Policy 포함)으로 미리 컴파일한다. 안내 1회와 수정 1회를 허용하고, 모델 호출은 최대 3회다. 토큰 상한은 `min(200k, budget)`이고 사용량은 snapshot으로만 알린다.
  - **비동기 명령.** control 큐가 직렬이고 App 요청 timeout이 10초라서 명령 안에서 모델을 부를 수 없다. 그래서 `planner.start`는 바로 돌려준다. snapshot에는 작은 `planner` 상태만 담고, 이 키는 쓰기 전에는 아예 없다. 초안 본문은 64 KiB snapshot 예산과 분리해 `planner.read`로 받는다.
  - **권한과 저장.** 저장하는 것이 없다. writer lock도, `.ai` 쓰기도, Run도, revision 변경도 없다. 계획 중 confirm은 `PLANNER_BUSY`로 거부하고 암묵적으로 취소하지 않는다. 사람이 편집기에 불러와 prepare → confirm을 해야만 실행되고, prepare가 다시 컴파일하므로 Planner에는 권한이 없다.
  - **호환성.** `plannerContractVersion: 1` capability를 두고 소비자 우선(#53 → #52)으로 머지한다.
  - **검증 설계.** #54 corpus L01–L14, 실제 모델 smoke, 실제 App UI 확인.
- 머지 뒤 계약 정밀화(`82cc3559`): App과 Runtime이 같은 값을 계산하도록 몇 가지를 정확히 적었다.
  - 요청 digest: `sha256:` + `JSON.stringify` 배열의 hex. statements가 없으면 `[]`다.
  - `planId`는 UUID이고, 시각은 epoch ms다.
  - 한 응답에 제출이 여럿이면 실패한 제출 1회로 센다.
  - statements가 없으면 목표가 유일한 AC다.
  - Discard는 App 안에서만 처리한다.
- 현재 검증: 설계가 인용한 코드 사실(줄 번호, 한도, 직렬 큐, 10초 timeout, 65,536 bytes 응답 상한, `ComplexPlanRequiredError` 계기)을 `20ff4632`에서 직접 확인했다. PR #60 CI(세 job)를 통과해 머지했다(`99c36abf`).
- 구현 착수: #52 Runtime(`Weavra-worktrees/v0.7b-complex-runtime`, `feat/v0.8b-planner-runtime`)과 #53 App(`Weavra-worktrees/v0.7b-complex-app`, `feat/v0.8b-planner-app`)을 하위 에이전트 두 개가 병렬로 구현 중이다. 머지는 계약대로 App → Runtime 순서다.
- 커밋 상태: `6e75ede4`(PR #60), 계약 정밀화 `82cc3559`, 이 기록. 후속 문서 PR(devlop 대상).

## 2026-09-25 KST — V0.8B #53 App Planner 소비자

- 목적: PLANNER_DRAFT.md §7·§9의 App 쪽 구현이다. 소비자 우선 규칙에 따라 Runtime(#52)보다 먼저 머지한다.
- 브랜치/worktree: `feat/v0.8b-planner-app`, `Weavra-worktrees/v0.7b-complex-app`(재사용). 하위 에이전트가 구현했고 메인 세션이 검토했다. Runtime #52는 별도 worktree에서 동시에 진행 중이다.
- 변경(`app/t3code`만):
  - **계약**(`packages/contracts/src/weavraControl.ts`):
    - `plannerContractVersion: 1` capability를 추가했다. 기존 App이 hello의 `commands` 목록을 엄격하게 해석하므로 이 목록은 바꾸지 않는다.
    - `planner.start`·`planner.cancel`·`planner.read` 요청, 엄격한 `planner-draft` 종류(응답 줄 ≤16,384 bytes), 새 오류 코드 3개, snapshot의 `planner` 상태를 추가했다.
    - `planner` 상태는 status별로 필드 조합을 강제하고, 알 수 없는 필드는 거부한다.
  - **서버**(`RuntimeController.ts`, 신규 `PlannerProjection.ts`):
    - Runtime이 capability를 알리지 않으면 planner 명령을 보내지 않고 로컬에서 거부한다.
    - `planner-draft`는 `planner.read`에 대해서만, 요청한 planId와 일치하고 delete claim이 없을 때만 받는다.
    - planner 상태는 이 서버가 `planner.start`를 보낸 Host에서만 받는다. 같은 planId 안에서는 digest·revision·시작 시각이 바뀌지 않아야 하고, 종료 상태는 고정되며, 사용량은 줄지 않아야 한다.
  - **클라이언트 상태**(`packages/client-runtime`):
    - 요청 digest를 계산한다. 평문 LAN HTTP에는 Web Crypto가 없어서, shared에 있던 `@noble/hashes`를 쓰는 순수 JS `sha256`을 추가했다. lockfile 변경은 없다.
    - 불러온 초안 표식과 경과 시간을 관리한다.
  - **UI**(`WeavraControls.tsx`): COMPLEX 편집기 아래에 "Draft with Planner"를 추가했다.
    - RUNNING일 때는 경과 시간·route·사용량과 취소 버튼을 보여 준다.
    - READY일 때는 "Planner proposal — unreviewed" 카드를 보여 준다. 편집기로 불러오기는 교체 전에 확인을 받고 rows만 바꾼다.
    - 검토 배너, 현재 아님 라벨, digest 불일치 라벨을 둔다.
    - Discard는 App 안에서만 처리한다. FAILED일 때는 고정 문구를 보여 준다.
    - 자동 prepare·confirm은 없다.
  - **문서**: `docs/operations/development.md`에 Planner 초안 절을 추가했다.
- 현재 검증(하위 에이전트):
  - `node scripts/validate.mjs t3` → `VALIDATE t3: ALL GATES PASS`. 첫 실행은 Electron 바이너리 다운로드 timeout(환경 문제)으로 실패했고, 다시 실행해 통과했다.
  - 테스트: contracts 41, server(RuntimeController 68, ControlTransport 53), client 40, UI 44, shared sha256 1.
  - 변이 확인: 서버 capability 게이트를 제거하면 2개, UI 게이트를 제거하면 1개, 불러온 뒤 자동 prepare를 넣으면 2개가 실패했다.
- 메인 세션 확인: digest 고정값 두 개(`sha256:29350ea7…`, statements 생략 시 `sha256:7e83f534…`)를 `shasum`으로 다시 계산해 일치를 확인했다. Runtime 에이전트에게도 같은 값과 App의 해석(commands 목록 불변, 토큰은 0에서 시작, status별 필드 규칙)을 전달했다.
- 커밋 상태: `cf21baf2`, `e564ac3a`, `2a75de0d`, `70a32c97`, `7fda16f9`, devlop 병합, 이 기록. devlop 대상 PR.

## 2026-09-25 KST — V0.8B #52 Runtime Planner 생산자

- 목적: PLANNER_DRAFT.md §4–§8의 Runtime 쪽 구현이다. App #53(PR #62)이 먼저 머지된 뒤 올린다.
- 브랜치/worktree: `feat/v0.8b-planner-runtime`, `Weavra-worktrees/v0.7b-complex-runtime`(재사용). 하위 에이전트가 구현했고 메인 세션이 검토했다.
- 변경(`runtime/pi/packages/company-runtime`):
  - `src/planner.ts`(신규):
    - 요청 digest와 분류를 계산한다. 초안 없는 prepare가 non-R3 `ComplexPlanRequiredError`를 낼 때만 진행한다.
    - Planning Context를 만든다. 파일 목록은 `runtime_list_files` 규칙과 Policy를 따르고, 크기는 196,608 bytes로 막는다.
    - 수정 메시지는 2,048 bytes 이하로 만든다.
    - 모델을 해석하고(fallback 없음), 도구 없는 Planner 세션을 연다.
    - 모델 호출마다 Host 허가, STALE 확인, `BudgetController` 예약을 차례로 거친다. 제출 인자는 SDK가 아니라 Host가 판정한다.
  - `host-control.ts`:
    - `planner.start`·`planner.cancel`·`planner.read`를 추가했다. 계획은 백그라운드에서 돌리고, 전체 요청에 timeout을 걸고, READY 직전에 STALE을 확인하고, 늦게 온 결과는 버린다.
    - dry-run은 prepare 파이프라인을 추출해 그대로 쓴다.
    - snapshot의 `planner` 상태, 계획 중 confirm의 `PLANNER_BUSY`, confirm 성공 시 planner 상태 비움, 소유 연결 종료·Host 종료 시 취소를 구현했다.
  - 프로토콜·설정:
    - `plannerContractVersion: 1`을 추가했다. App의 해석에 맞춰 hello의 `commands` 목록은 기존 11개 그대로다.
    - 새 오류 코드 3개와 실패 코드, `models.intents.plan`, `PlannerRoute`, `BudgetController.recordUsage`를 추가했다.
  - 문서: OVERVIEW·PARALLEL_AGENTS의 "Planner 없음" 문장이 PLANNER_DRAFT.md를 가리키게 했다. README에 V0.8B 절을 추가했다.
  - 메인 세션: PLANNER_DRAFT.md §7.4를 정정했다. #53 이전 App은 새 capability 키를 거부해 연결할 수 없다(`complexContractVersion`도 같았다). 그래서 #53을 먼저 머지한다.
- 현재 검증:
  - 하위 에이전트: 새 테스트 60개(`planner.test.ts` 11, `host-planner.test.ts` 49)가 §5.5 실패 코드, §7.2 거부(모델 호출 0), §8 행, L-행을 덮는다.
  - 변이 확인 15/15에서 테스트가 실패했다. 예: dry-run 생략, 4번째 호출 허용, READY 직전 STALE 확인 생략, 늦은 결과 반영.
  - `npm run check` exit 0. `./test.sh` exit 0(company-runtime 2,204 PASS).
  - #53 App과 함께 COMPLEX 14·PARALLEL 9 corpus 통과.
  - 메인 세션: App·Runtime을 합친 통합 브랜치에서 세 corpus(COMPLEX 14, PARALLEL 9, PLANNER 13)가 통과했다(falseCompletion 0). 계획 중 confirm을 막는 코드를 지우면 corpus가 실패한다.
- 계약 해석(보수적으로 정함):
  - 수정 뒤에 텍스트만 온 답은 DRAFT_INVALID이고, 안내는 수정 전에만 한다.
  - 다른 도구와 섞인 제출, 출력 한도에서 잘린 답(`stopReason: "length"`)은 실패로 처리한다.
  - prepare가 거부할 statements는 시작할 때 INVALID_REQUEST로 거부한다.
  - cancel·read는 STALE_PROJECT를 내지 않는다.
  - 호출 상한은 3회로 고정하고, token 상한만 예산의 최솟값을 따른다.
- 커밋 상태: `249cbc1d`, `e2d7b8cc`, `3a2c65f1`, `a64a4b6c`, devlop 병합, 이 기록. devlop 대상 PR.

## 2026-09-25 KST — V0.8B #54 Planner 통합 검증(실제 경계·실제 모델·실제 UI)

- 목적: #53(PR #62)·#52(PR #63)을 합친 실제 경계에서 Planner 계약(PLANNER_DRAFT.md §11)을 검증한다. 실제 모델 smoke와 실제 App UI 확인을 포함한다.
- 브랜치/worktree: `test/v0.8b-planner-integration`, `Weavra-worktrees/runtime-review-followups-2`(재사용, runtime·App 의존성 모두 있음). 메인 세션이 작성했다.
- 추가·변경 파일:
  - `scripts/planner-integration.mjs`(신규): Planner corpus.
    - 실제 Runtime 실행 파일, 운영 App `ControlTransport`와 엄격한 디코더를 쓴다.
    - 모든 snapshot에 App의 `ComplexProjection`·`PlannerProjection` 검사를 적용한다.
    - Planner와 worker는 대본 모델이 맡는다.
  - `scripts/run-complex-integration.mjs`: 기본으로 planner corpus까지 세 개를 실행한다. `WEAVRA_APP_ROOT`를 하위 프로세스에 넘기도록 고쳤다(전에는 버렸다).
  - `scripts/planner-live-smoke.mjs`(신규): 유료 opt-in이며 CI에 넣지 않는다.
  - `.github/workflows/ci.yml`: 단계 이름을 세 corpus에 맞췄다.
- corpus(13개 시나리오, 대본 모델, 유료 호출 0):
  - L01: READY → read → 초안 그대로 prepare(첫 시도에 성공) → confirm → COMPLETED.
    - 계획 중 revision은 그대로이고 writer도 없다. confirm 뒤 planner 상태가 비워진다.
    - Planning Context 확인(L13): 이름만 있고, 허용 경로 안이며, `.ai`·`.git`이 없고, 검사에 명령이 없고, 196,608 bytes 이하다.
    - 시작 전 snapshot에는 `planner` 키가 없다(L14).
  - L02: 위조 필드 → delete claim → 호출 2회 만에 DRAFT_INVALID.
  - L03: 범위 밖 claim → 2,048 bytes 이하의 수정 1회 → READY.
  - L04: 텍스트만 두 번 → 호출 2회 만에 NO_DRAFT.
  - L05: 응답 없음 → worker_timeout_ms(10초)에 TIMEOUT. 그동안 snapshot은 계속 응답한다.
  - L06: RUNNING 중 취소 → CANCELLED. 늦게 온 제출은 무시한다.
  - L07: 텍스트 → 무효 → 무효 → 정확히 호출 3회에서 DRAFT_INVALID. 4번째 호출은 없다.
  - L08: 오래된 revision, STANDARD 목표, R3 COMPLEX 목표는 Planner 호출 0회로 거부한다.
  - L08b: 사람이 시작한 Run이 진행 중이면 같은 Host는 PLANNER_BUSY, 다른 Host는 WRITER_PRESENT/ACTIVE_RUN으로 거부한다.
  - L09: 계획 중 confirm → PLANNER_BUSY. Run은 시작되지 않는다.
  - L10: RUNNING 중 설정 변경 → STALE.
  - L11: READY 뒤 변경 → `current: false`. prepare가 다시 검증해 거부한다.
  - L12: RUNNING 중 소유 연결 종료 → 새 Host에는 planner 상태가 없고, 저장된 변화도 없다.
  - 결과: `PLANNER INTEGRATION PASS: 13 scenarios; falseCompletion=0`. 완료되는 Run은 양성 대조 둘(L01, L08b의 사람 Run)뿐이다.
  - 같은 브랜치에서 COMPLEX 14·PARALLEL 9도 통과했다.
  - 변이 확인: Runtime에서 계획 중 confirm 거부를 지우면 corpus가 실패한다. RUNNING 상태가 사라진 것을 App의 PlannerProjection이 거부한다.
- 실제 모델 smoke(commandcode `deepseek/deepseek-v4.1-flash`, `max_parallel 2`, 각 1회):

  | 조건 | Planner | Run | 시간 | Run 보고 토큰 |
  |---|---|---|---|---|
  | AC에 파일 경로 없음 | READY, 8초, 호출 1회, 3,032 토큰, 작업 4개 | BLOCKED/CHECK_FAILED | 41초 | 90,130 |
  | AC에 파일 경로 명시(`--explicit-paths`) | READY, 4초, 호출 1회, 2,005 토큰, 독립 작업 2개 | COMPLETED, 작업·통합 PASS×3 | 82초 | 117,024 |

  - 첫 실행에서 Planner는 파일 이름을 `src/parser.js`·`src/formatter.js`로 추측했다. 등록된 검사가 불러오는 파일은 `src/parse.mjs`·`src/format.mjs`다.
    - Planning Context에는 허용 경로(src)의 파일 이름만 들어가고, 검사 명령·테스트 내용은 설계상 들어가지 않는다.
    - 검사가 실패하자 Kernel이 차단했다. 거짓 완료는 0이었다.
    - 사람이 검토 단계에서 고쳐야 하는 사례다. 이번 smoke는 초안을 그대로 받아들인 경우를 흉내 냈다.
  - AC에 경로를 적으면 Planner가 정확한 독립 계획을 냈고, 병렬 웨이브로 완료됐다.
  - 후속 개선 후보: 등록된 검사가 실행하는 파일 경로를 Planning Context에 넣기, 또는 제한된 읽기 도구. 설계 수정과 사용자 결정이 필요하다.
- 실제 App UI(dev 서버, 격리 상태 `/tmp/wx-ui/t3`·`WEAVRA_HOME=/tmp/wx-ui/weavra`, 헤드리스 Chromium, 대본 모델):
  - 흐름: "Draft with Planner" → RUNNING("1 of 3 model calls", route, 취소 버튼) → "Planner proposal — unreviewed" 카드(작업 2개) → Load into editor → 검토 배너와 작업 행 → Prepare → Confirm → COMPLETED.
  - confirm 뒤 Planner 카드는 사라졌다.
  - 종료할 때는 기록한 dev 서버 PID와, 작업 디렉터리를 확인한 포트 소유자만 종료했다. 남은 bridge 프로세스는 없었다.
- 커밋 상태: `7bc8f8d7`(corpus), `2bf0e75b`(smoke), 병합 커밋, 이 기록. devlop 대상 PR.

## 2026-09-25 KST — V0.8C #55 명시적 재실행 설계 계약

- 배경: 로드맵 #59 Phase F. Phase E(V0.8B Planner, #51–#54)가 닫힌 뒤 시작했다. 사용자 결정은 "중단 Run 이어서 실행"이었지만, 기존 계약이 재개·재생·재시도·되돌리기·증거 재사용을 모두 금지하므로 **명시적인 새 Run**으로 설계했다.
- 브랜치/worktree: `design/v0.8c-rerun-contract`, `Weavra-worktrees/v0.8a-parallel-contract`(재사용). 코드 사실 조사는 읽기 전용 하위 에이전트가 했고, 설계는 메인 세션이 작성했다.
- 산출물: `docs/architecture/COMPLEX_RERUN.md`(신규). #56 Runtime, #57 App, #58 corpus의 구현 계약이다.
- 결정과 근거(코드 확인 결과):
  - **깨끗한 시작 조건은 그대로다.** 새 Run의 시작은 `git status --porcelain`이 비어 있어야 한다(Runtime 소유 경로는 제외). 이전 Run이 남긴 변경이 있으면 START_FAILED가 된다. 현재 작업 공간을 기준선으로 받아들이는 선택지는 없고, Runtime은 커밋하지 않는다. 그래서 이 조건을 유지한다.
  - **`workflow.derive`(결정적, 읽기 전용, 모델 없음).** 최신 종료 COMPLEX Run(BLOCKED·CANCELLED·FAILED·INTERRUPTED, 미완료 행 있음, R3 아님)에서 후보 초안을 만든다.
    - parent와 AC는 같고, 작업 수·순서·의존성도 유지한다.
    - COMPLETED 작업은 claim 없는 검증 작업으로 바꿔 새로 검증한다. 모든 AC를 덮어야 하고 작업은 2–8개여야 하므로, 이 작업들을 빼지 않고 바꾼다.
    - 미완료 작업의 claim은 현재 파일 상태에 맞춘다. 파일이 있으면 `create`를 `modify`로 바꾼다.
    - 응답에는 prepare dry-run 결과, 정해진 형식의 메모(내용 없음), 남은 변경 경로(시작 검사와 같은 git status 기준, 최대 200개, 이름만)를 담는다.
  - **순서.** claim은 도출 시점의 파일을 따르므로, 사용자가 남은 변경을 커밋하거나 버린 뒤 다시 도출한다.
  - **저장하지 않는 것.** writer lock, `.ai` 쓰기, revision 변경, Run 사이 lineage가 모두 없다. 새 Run은 parent·plan ID가 새로 정해지므로 이전 증거와 절대 일치하지 않는다.
  - **App 선행 수정.** 종료된 Run 뒤에 writer가 남아 있으면 지금은 Prepare를 누를 수 없어 App만으로는 복구할 수 없다. 이 경우 Prepare를 허용하고, 판단은 Runtime에 맡긴다: 죽은 소유자면 복구 뒤 STALE_PROJECT, 살아 있으면 WRITER_PRESENT.
  - `rerunContractVersion: 1` capability, 새 오류 코드 `RERUN_NOT_APPLICABLE`. 머지는 소비자 우선(#57 → #56)이다.
  - 검증 설계: #58 corpus R01–R08, 실제 모델 smoke, 실제 UI 확인.
- 현재 검증: 인용한 코드 사실(`workspace.ts:14-20,71-79`, `workflow.ts:502`, `kernel.ts:951-952`, `WeavraControls.tsx:344-353` 등)을 `00302ecd`에서 확인했다. PR CI는 문서만 바꾼 상태로 세 job을 통과해야 머지한다.
- 커밋 상태: `8fb4d8e4`, devlop 병합, 이 기록. devlop 대상 PR.

## 2026-09-25 KST — V0.8C #57 App 재실행 소비자

- 목적: COMPLEX_RERUN.md §6·§7의 App 쪽 구현이다. 소비자 우선 규칙에 따라 Runtime(#56)보다 먼저 머지한다.
- 브랜치/worktree: `feat/v0.8c-rerun-app`, `Weavra-worktrees/v0.7b-complex-app`(재사용). 하위 에이전트가 구현했고 메인 세션이 검토했다. #56은 별도 worktree에서 동시에 진행 중이다.
- 변경(`app/t3code`만):
  - 선행 수정(`11f7a446`): 종료된 Run 뒤에 writer lock이 남아 있으면 Prepare를 허용한다. 모든 종료 상태에 적용한다. 이 연결의 Run, busy 상태, stale·disconnected 상태, Run이 없는 lock에서는 계속 비활성이다.
  - 계약:
    - `rerunContractVersion: 1`을 추가했다. hello의 `commands` 목록은 바꾸지 않았다.
    - `workflow.derive`, 엄격한 `derived-draft`(응답 줄 ≤49,152 bytes), `RERUN_NOT_APPLICABLE`을 추가했다.
    - `prepareCheck` 코드는 5종만 허용하고, 실패일 때만 코드를 둔다.
    - leftovers는 정렬·중복 없음·최대 200개·16,384 bytes이고, `clean` 값과 목록이 서로 맞아야 한다.
    - notes는 최대 16개이고 각 200 bytes 이하다.
  - 서버: capability가 없으면 derive를 보내지 않는다. `derived-draft`는 derive 응답일 때만, 같은 runId이고 delete claim이 없을 때만 받는다.
  - 클라이언트 상태: 재실행 가능 조건, derive 요청, 불러온 도출 초안 표식, 초안이 바뀌지 않았는지 확인하는 검사를 추가했다.
  - UI: 종료된 COMPLEX 실행 화면에 "Re-plan unfinished work"를 추가했다.
    - 교체 전에 확인을 받고, 목표·기준·작업 행을 채운다.
    - §7 배너를 보여 준다. 편집하면 "edited" 안내로 바뀐다.
    - leftovers를 네 가지 상태(dirty, truncated, unknown, clean)로 보여 준다.
    - prepare 검사 결과, 메모, Derive again 버튼, 거부 안내를 보여 준다.
    - 자동 prepare, Git 호출, 초안 저장은 없다.
  - 문서: `docs/operations/development.md`에 "Re-plan unfinished work" 절을 추가했다.
- 현재 검증(하위 에이전트):
  - `node scripts/validate.mjs t3` → `VALIDATE t3: ALL GATES PASS`. 전체 변경에 대해 실행했다.
  - 테스트: contracts +7(합계 48), server +8·transport +4, client +6, web +16(합계 60).
  - 변이 확인: capability 게이트를 없애면 서버 3개·UI 1개, 불러온 뒤 자동 prepare를 넣으면 5개, lock 허용 조건을 모든 writer 상태로 넓히면 2개가 실패했다. runId 일치, delete 금지, 교체 확인, R3 제외 등 추가 변이도 모두 잡혔다.
- 메인 세션: App의 해석(prepareCheck 코드 5종, leftovers 규칙, 문자열을 그대로 돌려줄 것, 이미 종료된 Run의 lock 해제는 revision이 바뀌지 않을 수 있다는 점)을 Runtime 에이전트에게 전달했다.
- 커밋 상태: `11f7a446`, `3376500f`, `7541c0e0`, `ab30f4d8`, `aecc9f30`, `886162c0`, devlop 병합, 이 기록. devlop 대상 PR.

## 2026-09-25 KST — V0.8C #56 Runtime `workflow.derive`

- 목적: COMPLEX_RERUN.md §3–§6·§8의 Runtime 쪽 구현이다. App #57(PR #67)이 먼저 머지된 뒤 올린다.
- 브랜치/worktree: `feat/v0.8c-rerun-runtime`, `Weavra-worktrees/v0.7b-complex-runtime`(재사용). 하위 에이전트가 구현했고, 메인 세션이 검토와 수정 1건을 했다.
- 변경(`runtime/pi/packages/company-runtime`):
  - `host-control.ts` `derive()`:
    - §3 조건을 표 순서대로 검사한다. 파일을 읽기 전에 `RUN_NOT_FOUND`, `RERUN_NOT_APPLICABLE`, `ACTIVE_RUN`, `STALE_PROJECT` 순으로 거부한다.
    - 그다음 설정을 읽고, claim 사실을 확인하고, 순수 도출과 dry-run(Planner와 공유하도록 `prepareDryRun`을 추출)을 한 뒤 leftovers를 모은다.
    - 파일을 읽은 뒤 revision을 다시 확인하고, 응답 49,152 bytes 상한을 적용한다.
    - lock·복구·`.ai` 쓰기는 없다. lock이 있어도 도출은 허용한다.
  - `complex-rerun.ts`(신규): 원본 적격성(R3는 원본 Run의 risk로 판정), 코드 포인트 단위 자르기, 메모 제한, `deriveRerunDraft`(COMPLETED는 claim 없는 검증 작업, 파일이 있으면 create→modify), leftovers 제한.
  - `workspace.ts`:
    - `cleanStartBlockers`를 `assertClean`과 공유한다. rename·copy는 두 이름을 모두 잡는다.
    - 읽기 전용 `readCleanStartBlockers`를 추가했다. Git이 실패하거나 프로젝트가 자체 Git 루트가 아니면 null을 돌려준다.
  - 프로토콜:
    - `rerunContractVersion: 1`을 추가했다. `commands` 목록은 바꾸지 않았다.
    - `derived-draft`와 `RERUN_NOT_APPLICABLE`을 추가했다.
    - `prepareCheck` 코드는 prepare 파이프라인 코드 5종만 쓰고, 나머지는 INVALID_REQUEST로 보낸다. 설정이 없으면 도출 자체를 `CONTROL_UNAVAILABLE`로 거부한다.
  - 문서: OVERVIEW, COMPLEX_SEQUENTIAL_WORKFLOW §8(메모), PARALLEL_AGENTS §12, STATE_STORE, README의 "재개 없음" 문장이 COMPLEX_RERUN.md를 가리키게 했다.
  - 메인 세션 수정(`82691ed2`): UI 확인에서 재실행한 Run을 다시 도출하자 제목이 `Verify: Verify: …`로 겹쳤다. 접두사는 이미 있으면 붙이지 않게 했고, 테스트와 계약 §4를 함께 고쳤다.
- 현재 검증:
  - 하위 에이전트:
    - 테스트 44개(`complex-rerun.test.ts` 24, `host-rerun.test.ts` 20)가 §3 거부와 판정 순서, §4 표의 모든 행, prepareCheck, leftovers(Runtime 소유 경로 제외, rename, 잘림, unknown), 읽기 전용, 결정성, 응답 상한, 새 Run 정체성을 확인한다.
    - 변이 확인 10/10에서 테스트가 실패했다.
    - `npm run check` exit 0. `./test.sh` exit 0(company-runtime 2,248 PASS).
    - #57 App과 함께 COMPLEX 14·PARALLEL 9·PLANNER 13 corpus를 통과했다.
    - Host 테스트의 derive·hello 응답 73줄이 #57 App의 엄격한 디코더를 모두 통과했다.
  - 메인 세션: 수정 뒤 re-run 테스트 44개와 `npm run check`를 통과했다. 통합 브랜치의 #58 corpus(`RERUN INTEGRATION PASS: 5`), 실제 모델 smoke, 실제 UI 확인은 #58 기록에 적는다.
- 커밋 상태: `37a7c738`, `1722e8f2`, `82691ed2`, devlop 병합, 이 기록. devlop 대상 PR.

## 2026-09-25 KST — V0.8C #58 재실행 통합 검증(실제 경계·실제 모델·실제 UI)

- 목적: #57(PR #67)·#56(PR #68)을 합친 실제 경계에서 재실행 계약(COMPLEX_RERUN.md §9)을 검증한다. 실제 모델 smoke와 실제 App UI 확인을 포함한다.
- 브랜치/worktree: `test/v0.8c-rerun-integration`, `Weavra-worktrees/runtime-review-followups-2`(재사용). 메인 세션이 작성했다.
- 추가·변경 파일:
  - `scripts/rerun-integration.mjs`(신규): 재실행 corpus.
    - 실제 Runtime 실행 파일, 운영 App `ControlTransport`와 엄격한 디코더를 쓰고, 모든 snapshot에 App `ComplexProjection` 검사를 적용한다. worker는 대본 모델이 맡는다.
    - 남은 변경은 corpus가 사용자 역할로 git을 직접 호출해 커밋하거나 버린다.
  - `scripts/run-complex-integration.mjs`: 기본으로 rerun corpus까지 네 개를 실행한다.
  - `.github/workflows/ci.yml`: 단계 이름을 네 corpus에 맞췄다.
  - `scripts/rerun-live-smoke.mjs`(신규): 유료 opt-in이며 CI에 넣지 않는다.
- corpus(5개 시나리오, 대본 모델, 유료 호출 0):
  - R01(+R05, R06): BLOCKED 원본(CT-001 COMPLETED, CT-002 검사 실패)으로 시작한다.
    - 첫 도출: CT-001은 검증 작업, CT-002는 create→modify와 메모. leftovers는 format·parse 두 파일이고, prepare 검사는 ok였다.
    - 두 번 도출한 결과가 byte 단위로 같았다. revision, writer, git status는 바뀌지 않았다.
    - parse를 커밋하고 format을 버린 뒤 다시 도출하자 CT-002가 다시 create가 되었고, 작업 공간은 깨끗했다.
    - 재실행은 COMPLETED였다. plan·parent 식별자가 새로 정해졌고, 모든 게이트가 새로 PASS했다. 검증 작업은 파일을 바꾸지 않았다.
  - R03: 최신이 아닌 Run → RUN_NOT_FOUND. 실행 중·COMPLETED·R3(삭제 거부로 BLOCKED) → RERUN_NOT_APPLICABLE.
  - R04: 남은 변경이 있으면 prepare는 성공해도 시작이 START_FAILED가 되고, 원본 Run이 최신으로 남는다. 깨끗한 시작 조건이 그대로임을 확인했다.
  - R02: 소유 Host를 강제 종료했다. 도출은 RUNNING 고아를 거부했고, prepare가 복구해 STALE_PROJECT를 돌려줬다. INTERRUPTED에서 도출한 초안으로 재실행해 COMPLETED했다.
  - R07: 이미 종료된 Run에 죽은 소유자의 lock이 남은 상태를 만들었다. lock이 있어도 도출은 되었고, prepare가 lock을 복구했다(revision이 바뀌지 않아 바로 prepare).
  - 결과: `RERUN INTEGRATION PASS: 5 scenarios; falseCompletion=0`. 같은 브랜치에서 COMPLEX 14·PARALLEL 9·PLANNER 13도 통과했다.
  - 변이 확인: Runtime의 create→modify 규칙을 끄면 corpus가 실패한다.
- 실제 모델 smoke(commandcode `deepseek/deepseek-v4.1-flash`, 1회, 123초):
  - 원본: CT-001이 COMPLETED(PASS×3, `src/parse.mjs`, 43,250 토큰)된 뒤 CT-002 구현 중에 스크립트가 취소해 CANCELLED가 되었다.
  - 도출: CT-001은 `Verify: Add parser`(claim 없음), CT-002는 `create src/format.mjs`였다. leftovers는 `src/parse.mjs`뿐이었다. 커밋 후 다시 도출하자 작업 공간이 깨끗했고 prepare 검사가 ok였다.
  - 재실행: COMPLETED. 검증 작업은 변경 없이 PASS×3, 형식화 작업은 파일 생성 후 PASS×3, 통합은 PASS×3이었다. 호출 5회, 토큰 125,438, cleanup CONFIRMED. snapshot 295개가 App 검사를 통과했다.
- 실제 App UI(dev 서버, 격리 상태 `/tmp/wx-ui/t3`·`WEAVRA_HOME=/tmp/wx-ui/weavra`, 헤드리스 Chromium, 대본 모델):
  - 제안 영역("1 of 2 tasks unfinished", "Re-plan unfinished work")이 보였다.
  - 도출 배너와 남은 변경 목록(`src/format.mjs src/parse.mjs`), "Derive again" 뒤 교체 확인 모달이 표시됐다.
  - Prepare → Confirm → COMPLETED로 끝났고, 완료 뒤 제안 영역이 사라졌다.
  - 이 확인에서 재실행한 Run을 다시 도출하면 제목이 `Verify: Verify: …`로 겹치는 문제를 발견했다. #56에서 수정했다(`82691ed2`).
  - 확인 스크립트는 처음에 브라우저 경로, 교체 모달, 대본 카운터 문제로 몇 번 다시 실행했다. 제품 결함이 아니라 스크립트 쪽 문제였다.
  - 종료할 때는 기록한 dev 서버 PID와 작업 디렉터리를 확인한 포트 소유자만 종료했다. 남은 bridge 프로세스는 없었다.
- 커밋 상태: `96a933d0`(corpus), `082dd65f`(smoke), 병합 커밋, 이 기록. devlop 대상 PR.

## 2026-09-25 KST — #65 Planner 검사 대상 경로(설계 개정 A1)

- 배경: V0.8B #54 실제 모델 smoke에서 AC에 파일 경로가 없으면 Planner가 모듈 이름을 추측했다(`src/parser.js`). 등록된 검사는 `src/parse.mjs`를 불러오므로 Run이 BLOCKED/CHECK_FAILED로 끝났다(거짓 완료 0). 사용자 결정으로 backlog #65를 진행했다.
- 브랜치/worktree: `feat/planner-check-targets`, `Weavra-worktrees/v0.7b-complex-runtime`(재사용). 설계 개정은 메인 세션이, 구현은 하위 에이전트가 했고, 실제 모델 확인은 메인 세션이 했다.
- 설계(PLANNER_DRAFT.md §4.1 개정 A1):
  - 검사의 테스트 파일은 검증 기준(verifier source)이라 보호 경로다. worker는 이름·내용을 볼 수 없다. 이 원칙은 그대로 둔다.
  - Host가 테스트 파일의 JS/TS 상대 import(`import`/`export … from`/`import()`/`require`)를 실행 없이 결정적으로 해석한다.
  - 해석 결과 가운데 허용 경로 안에 있고, 목록 Policy를 통과하며, 검증 파일이 아닌 모듈 경로만 `checks[].exercises`로 준다. 개수는 검사당 16개, 전체 64개까지다.
  - 검증 파일의 이름·내용·검사 명령은 계속 넣지 않는다. 계획 규칙에는 "claim을 고를 때 exercises 경로를 우선하라"를 한 줄 추가했다.
  - wire는 바뀌지 않으므로 App 변경도 없다.
- 구현(`runtime/pi/packages/company-runtime`):
  - `src/check-exercises.ts`(신규):
    - 실행하지 않는 lexer: 주석·문자열·템플릿·정규식을 건너뛰고, escape가 없는 `./`·`../` 리터럴만 받는다.
    - 안전한 읽기: trust snapshot 규칙을 따르고 파일당 262,144 bytes까지만 읽는다. 링크·바이너리·보호 이름은 건너뛴다.
    - 확장자 없는 경로는 정확히 하나가 있을 때만 해석하고, `index.*`도 같은 규칙이다.
    - 필터와 개수 제한을 적용하고, 취소를 확인한다.
  - `src/planner.ts`: 계획 규칙을 추가하고 Planning Context `checks`에 exercises를 넣었다.
  - `scripts/planner-integration.mjs` L01: `test-parse → ["src/parse.mjs"]`, `test-format → ["src/format.mjs"]`이고 문맥에 `test/` 경로가 없는지 확인한다.
- 현재 검증:
  - 하위 에이전트:
    - 새 테스트 12개가 모든 import 형태, 거부해야 할 import, 주석·문자열 안의 import, 허용 경로·보호 경로·검증 파일 제외, 확장자 해석, 개수 제한, 읽기 실패, 누설 없음, 결정성을 확인한다.
    - 변이 확인 4종(허용 경로 필터, 검증 파일 제외 두 가지, bare specifier)을 모두 잡았다.
    - `npm run check` exit 0. `./test.sh` exit 0(company-runtime 2,261 PASS).
    - COMPLEX 14·PARALLEL 9·PLANNER 13·RERUN 5 corpus가 모두 falseCompletion 0으로 통과했다.
  - 메인 세션 실제 모델 smoke(commandcode `deepseek/deepseek-v4.1-flash`, `max_parallel 2`, **AC에 경로 없음**, 1회):
    - Planner: READY, 5초, 호출 1회, 2,208 토큰. `src/parse.mjs`·`src/format.mjs`를 claim한 독립 작업 2개였다.
    - Run: COMPLETED(병렬 웨이브, 작업·통합 PASS×3), 72초, 125,490 토큰, cleanup CONFIRMED.
    - 같은 조건의 개선 전 smoke는 모듈 이름을 추측해 BLOCKED였다.
- 커밋 상태: `f675afa9`(설계 개정), `99bb86d0`(구현), devlop 병합, 이 기록. devlop 대상 PR.

## 2026-09-26 KST — 회사 업무용 로컬 파일럿 기반 제품화

- 요청과 범위: 회사 업무에 사용할 제품화 작업을 진행했다. 도입 형태 질문에 답변이 없어 사전에 안내한 개발자별 로컬 web/desktop 기준으로 진행했다. 관리형 서비스·회사 배포·실제 모델 품질 검증 완료를 뜻하지 않는다.
- 작업 위치: `feat/company-pilot`, `Weavra-worktrees/company-pilot`, 시작 HEAD `778b10f2`. 원래 `devlop`과 이전 `workflow-guidance` 작업 트리는 보존했다. commit, push, PR 생성, merge는 하지 않았다.
- Runtime 변경:
  - `weavra project init --config <검토된 YAML>`이 Git 루트에서 설정을 검증한 뒤 `.ai/config.yaml`만 덮어쓰기 없이 발행한다. 기존 설정·안전하지 않은 경로·writer lock은 거부하며, `.gitignore`, 자격 증명, 세션, Runtime 상태를 자동 수정하지 않는다.
  - `weavra project doctor [--json]`은 Git/HEAD/작업 트리, 설정, 필수 검사와 실행 파일·작업 디렉터리, Runtime 상태, sandbox·예산 사전조건을 읽기 전용으로 보고한다. SDK 인증, 네트워크 연결, 검사 통과 또는 완료 증거를 주장하지 않는다. 기존 홈 전용 `setup`/`doctor`는 그대로다.
  - 메인 검증에서 lock 없는 활성 Run을 READY로 보고하는 새 진단의 누락을 재현했다(exit 0, 회귀 기대값 1). `ACTIVE_RUN_PRESENT`로 차단하도록 수정했고 동일 회귀에서 상태·lock 무변경을 확인했다. 자동 복구 범위는 넓히지 않았다.
- App 변경: 시작 실패 옆에 현재 설정의 상태·검사 수·모드를 표시하고 `weavra project doctor` 및 별도 모델 설정/인증 점검을 안내한다. stale일 때 캐시된 설정을 숨긴다. 실행 카드의 링크는 기존 증거 영역으로 이동하고 포커스를 전달한다. 프로토콜, 실행/승인/복구 권한, 디자인 토큰 및 의존성을 변경하지 않았다.
- 설치 검증 중 발견한 기존 검사 문제: 새로 받은 OpenRouter 카탈로그에 `anthropic/claude-3-haiku`가 없어 SSE 테스트의 타입 검사 2건이 실패했고, 원래 테스트도 undefined model 오류와 30초 timeout으로 실패했다. 이전 캐시를 가진 원 checkout은 타입 검사가 통과했다. 해당 테스트만 고정된 typed 모델 fixture로 분리했고, thinking on/off 양쪽과 실제 client 호출·정상 스트림 종료를 검증하도록 보강했다. assertion 삭제, timeout 증가, skip은 하지 않았다.
- 운영 안내: `docs/operations/LOCAL_TEAM_PILOT.md`와 README 링크에 독립 설치, 검토된 프로젝트 설정, 명시적 control opt-in, 파일럿 전용 홈, 사람의 계획·변경 검토, 중단 후 부분 변경 처리, 백업 및 실제 업무 측정 항목을 정리했다.
- 현재 실행 결과(Node 24.19.0 / pnpm 11.10.0):
  - 두 루트의 frozen ignore-scripts 설치, 검토된 모델 데이터 준비, 최종 Runtime `npm run build:offline` exit 0.
  - Runtime `npm run check` exit 0: Biome 1,533 files / 수정 없음, dependency/import/entry graph, shrinkwrap/install-lock, native TypeScript, browser smoke gate 통과.
  - 실제 launcher/config 집중 회귀 4 files / 162 tests PASS. SSE 회귀 1 file / 12 tests PASS. App workflow 제어 회귀 1 file / 64 tests PASS. 반복 실행 결과를 합산하지 않는다.
  - Web package typecheck, 변경 UI의 fmt/lint, 주요 변경 파일 LSP 오류 진단 통과. Web production build exit 0(17초); minified chunk 500 kB 초과 경고는 억제하지 않고 남겼다.
- 실제 제품 흐름: 격리된 Git 프로젝트·App DB·Runtime 홈·대본 loopback 모델에서 UI로 prepare와 confirm을 실행했다. 정상 STANDARD Run은 실제 파일 변경, self-check 2 PASS, 독립 review PASS, final test 2 PASS 후 COMPLETED였다. 결함 작업은 parse check FAIL로 BLOCKED였고 부분 변경을 보존했다. 모델이 없는 경우 START_FAILED가 표시됐다. 실제 App 서버 종료 후 제어가 비활성화되고 설정 값 11개가 모두 숨겨졌다. 유료 모델 호출이나 회사 저장소 사용은 없었다.
- 화면 검증: 최종 렌더링 소스 이후 375/768/1280 px에서 시작 실패·완료 증거·검사 실패·연결 끊김의 PNG 12개를 직접 확인했다. 파일 형식·크기·최신성과 가로 넘침 없음, 실제 증거 링크의 fragment 및 대상 포커스를 확인했다. 독립 기능/구조 검토와 시각/배치 검토가 각각 12/12 이미지를 열어 PASS를 반환했고, 종합 QA도 blocking 없이 PASS였다.
- 정리: 소유한 App 서버와 Chromium 세션을 종료하고 임시 브라우저 프로필 및 Git/Runtime/App fixture 디렉터리를 제거했다. 스크린샷과 검증 보고서는 원 checkout의 미추적 `.omo/productization/`에 남겼으며 제품 소스나 실사용 데이터에 섞지 않았다.
- 한계: 전체 Runtime/App test suite, 원격 CI, 네이티브 Electron/모바일 설치, 서명된 배포 패키지, 실제 회사 계정·저장소·모델 비용/품질은 이번 결과가 아니다. 회사의 허용 모델·필수 검사·배포/보관 정책과 첫 실제 업무 수용 검증은 운영자가 확정해야 한다.

## 2026-09-27 KST — 실제 업무 설정 및 bounded-monorepo 증거 수집

- 요청: 소유자가 저장소 선택을 위임하고 기존 OpenAI codex-lb 및 commandcode 사용을 승인했다. 기존 미커밋 파일럿을 보존하고 별도 Runtime/App 홈과 깨끗한 Weavra 작업 checkout을 준비했다. 계정 토큰을 복사하거나 기존 라우터를 교체하지 않았다.
- 실제 차단 재현: 모델 등록·인증 준비와 기존 doctor는 통과했으나 시작은 Run 생성 전 `Git evidence collection failed`로 거부됐다. 기준 저장소는 25,021개 추적 항목·283,042,746 bytes, Git staged index 출력 3,254,602 bytes로 기존 2 MiB 출력/5,000개 항목/32 MiB 한도를 넘었다.
- 변경: `company-runtime/src/config.ts`, `workspace.ts`, `workflow.ts`에 명시적 유한 프로필을 추가했다. 전체 기존 증거 범위의 해시를 새로 수집하고, 편집 범위 밖 파일은 내용 대신 지문을 유지한다. 기존 추적 링크는 대상 문자열만 관찰하며 변경 시 실패한다. worker/보호 경로/검사/Kernel 권한은 그대로다.
- 진단: 기존 `project-readiness.ts`에 같은 읽기 전용 collector를 연결했다. 용량·지원하지 않는 항목·읽기 실패를 구별하며, 검사 실행·모델 호출·writer·상태 수리를 하지 않는다.
- 현재 검증:
  - doctor 회귀에서 잘못된 READY 두 건을 재현(2 FAIL/19 PASS)한 뒤 수정했다.
  - config/workspace/observation-files/verifier-trust/launcher-project 통합 5 files / 158 PASS, exit 0.
  - SDK company-runtime-workflow 53 PASS. opaque 파일의 늦은 변경이 완료를 막는 회귀를 포함한다. 중복 실행 수치는 합산하지 않는다.
  - `npm run check:ci`와 `npm run build:offline` exit 0. 비수정 Biome 1,534 files, 타입·의존성·import·entry graph·shrinkwrap/install-lock·browser gate 통과.
  - 실제 모노레포 shared probe: 25,022개 항목·283,044,034 bytes, 15.663초. 새 프로필을 선택한 실제 `project doctor --json`도 READY였다.
- 운영: 별도 App 재시작 후 인증·업무 checkout 등록을 확인했다. 실제 모델 작업은 새 설정으로 다시 prepare/confirm했고 현재 실행 결과는 아직 판정하지 않았다. 로컬 경로·Run 증거·정리 영수증은 저장소 외부 운영 기록에 보관한다.
- 한계: 명시된 용량과 시간 안에서만 지원하며, OS sandbox나 청구 한도를 뜻하지 않는다. 실제 업무 검사들은 공유 의존성을 사용하는 검토된 로컬 명령으로 실행한다. 전체 Runtime/App 테스트, 원격 CI, 네이티브 설치·공용 배포 검증은 이번 결과가 아니다.
- commit 상태: staging, commit, push, PR, merge 없음. 기존 파일럿 및 이전 작업 변경을 보존했다.

## 2026-09-27 KST — codex-lb 실제 작업 수용 검증 완료

- 실제 프로필: 소유자가 승인한 기존 `codex-lb/gpt-6-astra`. 기존 계정 라우터를 사용했고 계정 토큰·개인 세션을 복사하지 않았다. commandcode는 허용된 대안이지만 이번 실행에는 사용하지 않았다.
- 첫 실제 Run `b8d8f13a-47b3-4d9e-aa53-2af5501fc4cb`는 compatible 모드에서 `readReceipt`를 반복 제출해 IMPLEMENT에서 FAILED였다. 파일 변경 없이 writer를 해제했고 실패 이력을 보존했다. 일부 측정 토큰 161,068개(캐시 포함)로 설정 예산도 초과했으므로 비용/완료로 해석하지 않았다.
- 예산 증가나 같은 요청의 자동 반복 대신 기존 strict mutation 모드를 명시적으로 선택하고 변경 작업임을 명확히 한 새 계획을 확인했다. strict/anchored 회귀 2 files / 75 PASS, 실제 doctor READY, exit 0.
- 새 Run `7464f897-09ae-4100-84a2-1a33e608b6eb`: STANDARD/R1/EDIT, COMPLETED/COMPLETE, writer 없음, active agents 0. acceptance 1개 충족, self-check/final test의 검사 기록 4 PASS, 독립 Reviewer PASS.
- Developer와 Reviewer 두 worker가 실제 프로필로 성공했다. 소요 242.488초, provider 보고 토큰 89,208개(캐시 포함), 4 worker/100,000 token 예산 안에서 완료했다. 금전 비용과 upstream 계정별 라우팅은 확인하지 않았다.
- 결과는 격리된 Weavra 기준 checkout의 `WeavraSettings.tsx` 한 파일(22 insertions/14 deletions)에 남겼다. 기존 파일럿 수정의 실제 모델 수용 재현이며 중복 병합하지 않았다. 등록된 Web 제어 테스트와 타입 검사는 Runtime이 새로 실행했다.
- 모델 소스 자체를 별도 Web 서버로 렌더링했다. 연결 시 설정 8개가 보이고, 실제 backend 종료 후 값 0개·입력 비활성화·stale 안내가 나타났다. 1280/375 px 화면을 직접 확인했고, 운영 App 재시작 후 완료 Run·인증·프로젝트 등록도 유지됐다.
- 정리: 검증 App/Web/Chromium과 상태 watcher 종료, 임시 브라우저 프로필·QA 홈·하위 작업의 임시 build 산출물 제거. 의도된 운영 홈·실행 스크립트·실제 Run 기록·검토할 diff는 보존했다. 두 checkout의 `git diff --check` 통과, 실제 작업은 한 파일만 변경, writer lock 없음.
- 작업 뒤 doctor의 WORKSPACE_DIRTY는 보존한 결과를 검토하기 전 새 실행을 막는 정상 동작이다. 커밋·머지·배포하지 않았다. 로컬 단일 사용자/승인 프로필의 첫 작업 수용 결과이며 외부 회사 저장소·공용 운영·네이티브 패키지·SLA 검증은 아니다.

## 2026-09-27 KST — 승인된 커밋과 로컬 병합 준비

- 소유자가 기존 검증 결과의 커밋·머지를 명시적으로 승인했다. `feat/company-pilot`을 기존 개발 브랜치 `devlop`에 로컬 병합하며 push·PR·배포는 포함하지 않는다.
- 커밋을 SSE fixture (`5f446711`), bounded workspace evidence (`aac52088`), 프로젝트 init/doctor (`9918b8e9`), App 시작 실패·증거·stale 처리 (`20464130`), 운영 문서로 나눴다. 각 구현과 직접 회귀를 함께 보존했다.
- 이번 새 검사: SSE 12, Runtime 집중 회귀 233, SDK workflow 53, App controls 64 tests PASS. Runtime `npm run check:ci`와 App scoped typecheck/lint/format도 exit 0. 이전 실모델·UI·빌드 결과와 구별하며 새 유료 모델 실행은 하지 않았다.
- `devlop`의 미추적 `.omo/`와 별도 first-task의 실모델 재현 diff·Run 기록은 보존한다. 동일 stale 수정의 재현 결과를 중복 병합하지 않는다. 자격 증명·개인 홈·스크린샷·임시 증거는 커밋에 넣지 않는다.
- 병합 뒤에는 동일 tree인지 확인하고 대상 checkout의 정적 검사·오프라인 빌드 및 집중 App 검사를 실행한다. 최종 병합 hash와 실제 종료 결과는 외부 운영 인계 기록에 남긴다.

## 2026-09-28 KST — task4 선행 Runtime checkout identity stdio

- 범위: 전체 task4 coordinator가 아니라, App이 `task.checkout`에 넣을 정확한 Runtime checkout identity를 얻는 선행 조건만 구현했다. task3 소유권 checkout, coordinator/RPC/UI, commit·staging·merge·push·배포·모델 추론은 건드리지 않았다.
- Runtime: 기존 `readCheckoutIdentity` bounded evidence collector를 그대로 사용하는 capability-gated read-only `workflow.checkout`을 추가했다. 요청은 cwd·owner·mutation sequence·revision을 받지 않으며, 기존 strict `commands` tuple은 바꾸지 않았다. dirty/unsupported/root drift, writer/active Run/accepted admission을 거부하고 capture 전후 configuration 및 canonical state가 달라지면 실패한다. writer·복구·검사·모델·repair·Run/state mutation은 수행하지 않는다.
- App: `packages/contracts/src/weavraControl.ts`에만 동일 wire schema를 복제하고 `RuntimeController.checkout` adapter를 추가했다. `checkoutIdentity: 1`이 없는 Runtime에는 요청을 보내지 않으며, 응답 root가 server-resolved trusted root와 다르면 `INVALID_PAYLOAD`로 거부한다.
- 회귀: Runtime actual stdio fixture가 wire identity를 받아 subsequent task preparation에 사용하도록 변경했다. arbitrary cwd, dirty/root drift, active writer, capture 중 config/state change를 deterministic barrier로 검증했다. App은 schema round-trip, legacy capability refusal, wrong-root response를 검증했다.
- 현재 검증(Node 24.19.0 / pnpm 11.10.0):
  - Runtime focused 2 files / 39 PASS. App focused 최종 2 files / 144 PASS.
  - 변경 Runtime 6 files Biome, 전체 native typecheck, 변경 App 4 files lint/fmt, contracts/server typecheck exit 0. App typecheck의 기존 Effect suggestion은 보존했다.
  - Runtime `npm run check:ci` exit 0(Biome 1,542 files, dependency/import/entry graph, shrinkwrap/install-lock, type 및 browser smoke). `npm run build:offline` exit 0, coding-agent bundle 51 files / 7.8 MiB.
  - `corepack pnpm exec vp run --filter t3 build` exit 0. Web 6,083 modules 및 server production bundle을 빌드했다. 기존 500 kB chunk 경고는 숨기지 않았다.
  - production `bin/weavra bridge --stdio --project-trusted --control` smoke에서 capability 1, legacy commands tuple 불변, wire identity와 collector 결과 exact equality, `.ai`에는 config만 존재, model files 0, launcher exit 0을 확인했다. 소유한 임시 Git/home fixture와 smoke script를 제거했다.
- 정리: staged files 0, `git diff --check` exit 0. 기존 task1/2/5 미커밋 변경은 보존했고 task3 파일은 변경하지 않았다. 작업 증거는 저장소 밖 `task-4-checkout-identity.txt`에 남긴다.
- 한계: 이는 task4 완료가 아니다. thread root resolution, coordinator persistence/recovery, ownership guard, RPC/client/UI 및 실제 problem-cycle acceptance는 후속 작업이다.
- 커밋 상태: staging, commit, push, merge, deploy 없음.

## 2026-09-29 KST — 통제 작업의 명시적 Runtime 복구 검증

- 상태: 같은 대화 problem-cycle의 Runtime 복구 증분은 검증했다. App 복구 RPC/UI 연결과 전체 corpus·실제 모델 결함 replay는 아직 진행 중이다. 제품 전체 완료로 기록하지 않는다.
- 원인: 기존 App은 프로세스 중단 후 확인된 작업을 격리했지만 명시적 복구 경로가 없었다. Host PID 사망만으로 별도 검사/LSP 프로세스의 정리를 증명할 수도 없었다.
- 구현: `workflow.recover`/`taskRecovery: 1`, 최초 writer의 execution 귀속, canonical metadata/revision/lock identity CAS, admission의 NOT_STARTED/UNCONFIRMED/CONFIRMED cleanup 기록을 추가했다. UNCONFIRMED는 interruption을 기록하되 원래 dead-owner lock을 보존하고 generic prepare/open의 해제를 거부한다. 새 Run·confirm 재전송·작업 되돌리기는 없다.
- SDK: bound task만 `allowCredentialCommands: false`를 사용한다. 저장된 인증 값과 provider/model header의 명령 실행을 실제 해석 시점에 거절하고 기본 자유 실행 동작은 보존한다. custom provider 코드를 sandbox한다고 주장하지 않는다.
- 현재 검증: 복구 RED 2개, credential RED 6개 실패를 먼저 확인했다. 부모가 stdio command 등록 누락, clock callback의 this 손실을 고쳤다. 같은 task prepare는 기존 receipt를 반환할 수 있으므로 이를 새 task 실행 거절과 구분해 검사했다.
- 최종 집중 검사: Runtime 6 files/170 PASS, SDK 인증·provider 6 files/147 PASS. `npm run check:ci`와 `npm run build:offline` exit 0. App wire mirror 2 files/76 PASS 및 contracts typecheck exit 0. 실제 App recovery 검증은 이 수치에 포함하지 않는다.
- 독립 검토: Runtime/SDK 증분 APPROVE, source blocker 없음. read-only review이며 테스트 실행은 부모 근거를 따른다.
- 별도 UI 회귀: 긴 controlled task footer를 overflow 계산에 포함했다. 2개 실패 회귀 이후 198 tests/types/build 및 좁은 독립 코드 검토가 통과했다. ReactNode 객체 의존성으로 생긴 렌더 반복도 실제 화면에서 재현해 Boolean 존재 여부로 수정했다. 최종 App recovery 화면 검증은 후속이다.
- 커밋 상태: 제품 staging/commit/merge/push/deploy 없음. 기존 미커밋 작업·failed Run·실행별 실패 증거를 보존했다.

## 2026-09-30 KST — 저장 분석 재개와 확인 전 회귀 수정

- 상태: task9 및 F1–F4의 전체 완료 전이다. 보존된 원래 Runtime 응답은 `UNSUPPORTED_WORKFLOW`이며 App이 `PREPARE_REJECTED`로 표시했다. 원문 generic `Fix`는 intent 미확정으로 거부된다. 같은 결함에 `bug`를 명시한 새 초안은 bugfix로 분류되지만 원문 경로가 개선됐다는 증거는 아니다. 분류기·oracle·모델·예산을 변경하지 않았다.
- 저장 분석의 같은 thread/task/message, 완료 메시지와 event projection의 정확한 일치 및 원본 DB/WAL 해시를 확인했다. 기존 분석은 1회/78,053 reported tokens이며 재분석은 하지 않았다. 새 Runtime Run은 아직 없고 추가 실제 호출은 0이다. 동결된 `codex-lb/gpt-6-astra`, Run당 4 worker/100,000 reported tokens/재시도 0 조건을 유지한다.
- 독립 검토에서 발견한 세 결함을 수정했다. ProviderService는 released generation과 controlled session identity를 구분한다. controlled analysis는 Reactor의 active cursor와 Service의 persisted free cursor를 승계하지 않는다. confirm intent 없는 handoff/draining UI는 기존 abort/reprepare 경로를 제공한다. 명시적 unsafe resume 거부와 ownership fencing은 유지한다.
- 직접 회귀와 관련 검증: App 5 files/244 PASS 및 coordinator 59 PASS. 신규 테스트 타입·동기화 문제와 기존 Mac linked-checkout fixture의 비정규 경로를 고쳐 재검증했다. Runtime 집중 76 PASS; 최초 Unix socket EPERM 실패를 보존하고 승인된 동일 복구 검사 27 PASS로 구분했다. Runtime check:ci/build:offline, App production build, server/web typecheck 통과. 기존 Effect suggestions 및 lint의 기존 unused-parameter 경고는 성공 증거와 구분해 보존했다.
- 외부 실증 driver는 원본을 보존한 별도 사본에서 현행 prepare-only abort 계약과 상태를 맞췄다. offline driver 38 PASS. 목표 재문구·새 preview·정확한 확인·실제 Kernel 및 UI 결과는 별도 단계이며 테스트 PASS로 대체하지 않는다.
- 운영 문서와 계약 문서의 현재 지원 경로·미완료 범위를 갱신했다. 활성 omonyang 프로젝트 상태와 개인 App DB는 변경하지 않았다. 기존 미커밋 파일을 보존했으며 commit/staging/merge/push/deploy 없음.

## 2026-09-30 KST — 실제 replay 완료 증거와 최종 수용 잔여

- 위 중간 기록 이후 사용자의 실행 승인을 받았다. 만료된 preview `e2d9b7e9-9ab2-44e5-91b1-dd026bd3b017`은 실행하지 않고 보존했다. 새 preview `153b5b33-f97d-40a7-b48a-850421ae01db`의 goal/checkout/HEAD/허용 파일/검사/모델/예산/재시도가 동일함을 비교하고 정확한 확인을 한 번 전달했다. 저장 분석 재호출은 0이다.
- 실제 Run `798d5577-d69b-4950-a086-f25712cd9b66`, execution `1453f1cd-b524-4cc7-b0f9-1598e0de4536`은 Kernel COMPLETED/COMPLETE, Run revision 19/code revision 0, 기준 2 MET, 독립 Reviewer PASS, strict 등록 검사 2종의 SELF_CHECK/TEST 4 PASS다. baseline의 정상 connected 설정에서 재현된 stale 11필드는 최종 검사에서 0이다. model diff는 별도 target `b7954d94`의 `WeavraSettings.tsx` 한 파일 26삽입/17삭제이며 제품 checkout으로 복사하지 않았다. 이는 역사적 실제 결함 replay이며 회사 생산성 실적 주장이 아니다.
- 사용량: frozen `codex-lb/gpt-6-astra`, Developer 82,170/Reviewer 15,617 = 2 canonical worker invocations, 내부 model turns 6, 97,787 reported tokens. Run당 잔여 2 worker/2,213 tokens, revision retry 0. 기존 분석 1회/78,053을 별도로 기록한 전체 관측 합계는 175,840이다. 사전 누적 검사만으로 다음 한 호출의 hard token cap을 보장하지 못한다는 기존 한계를 기록하며 추가 유료 호출은 하지 않았다.
- 최초 actual driver는 cleanup 상세 페이지 UNKNOWN 때문에 FAIL했다. authoritative admission은 CONFIRMED였으나 task-bound projection이 이를 받지 않았던 정보 누락이다. 원 FAIL/raw pages를 보존하고 exact admission/Run/metadata·terminal·agents 0·writer false를 요구하는 좁은 read projection을 고쳤다. legacy uncertainty 우선, project revision/writer drift 거절을 유지했다. 기존 success assertion을 완화하지 않고 같은 Run 네 category를 새로 읽어 PASS했고 canonical state·모델 diff는 byte 불변이다.
- 추가 집중 검증: Runtime evidence/actual stdio 45 PASS, uncertainty 추가 회귀를 포함한 evidence 12 PASS(중복 합산하지 않음), 최종 check:ci/build:offline PASS. 최초 병행 build 중 dist 파일 부재 실패와 테스트 fixture 작성 실패는 별도 로그로 남겼다. F2 독립 재검토 최종 ACCEPT이며 이전 세 회귀의 closure도 유지한다.
- 실제 웹 UI: 원래 같은 thread의 분석/검토된 context와 완료 결과를 복원했다. 결과·strict check·cleanup confirmed의 1280/375 표시, 소유 App 종료 후 historical/unverified 및 버튼 비활성화, 같은 DB 재시작 후 재실행 없는 fresh 결과 복원이 PASS했다. historical과 transport-disabled 전환을 동시에 가정한 첫 관찰 FAIL을 보존하고 실제 두 번째 전이까지 기다린 동일 assertion으로 PASS했다. 실제 target Settings도 별도 무추론 관찰에서 1280/375 stale 값 제거와 disabled/guidance를 확인했다. 등록 oracle와 이 추가 관찰을 구분한다.
- 완료 한계: actual confirm은 승인된 exact RPC 경로여서 실제 유료 확인 버튼 클릭의 전체 UI 경로는 미실증이다. 최종 tree의 모든 실패 카드 수동 QA도 남는다. F1/F3/F4 전체 CLOSED를 주장하지 않는다. 원문 generic Fix 분류 경로도 그대로 거부되며 `bug` 재문구는 의미 동일 입력의 명확화일 뿐 일반 경로 개선 증거가 아니다.
- 원본 DB/WAL·기존 실패 증거·동결 oracle/profile/예산과 다른 프로젝트 Boulder를 보존한다. 소유 프로세스만 정상 종료했고 no staging/commit/merge/push/deploy를 유지한다. 상세 상태표·해시·재개 경로는 `/tmp/weavra-dots-continuation-20260930/FINAL-HANDOFF.md`와 단일 `actual-usage-ledger.json`을 참조한다.
- 최종 보존 감사의 구분: 원본 DB/WAL·실패 receipt·등록 trust·Run 상태는 불변이다. 다른 활성 프로젝트 소유의 전역 Boulder는 시작/종료 hash가 달라 동시 변경을 관측했다. 이 continuation은 그 파일에 쓰지 않았으며 복원하거나 덮어쓰지 않았다. 따라서 Boulder의 byte 불변을 주장하지 않는다.

## 2026-09-30 KST — 추가 무과금 실패 화면 관찰

- 위 인계 이후 final production App과 원래 합성 task7 presentation peer로 8 cases를 관찰했다. START_FAILED/no-Run, BLOCKED, INTERRUPTED, build-only COMPLETED, stale symptom check, registration mismatch, WAITING_APPROVAL→reject→BLOCKED, WAITING_APPROVAL→cancel→CANCELLED 모두 PASS. Runtime/Kernel 실제 통합이나 실제 모델 출력 증거로 확대하지 않는다.
- 1280/375 결과·unverified 이유, overflow 0, 승인 상단/제어 별도 캡처, native Tab/Shift+Tab, same-task hash focus, evidence ref의 native Space→matching check focus를 확인했다. 알림 가림·관찰 드라이버 라벨/키 동작 실패는 보존한 뒤 최종 observer8에서 보완했다. 추가 제품 코드는 변경하지 않았다.
- 추가 실제 모델/분석/Kernel 호출 0, 원본 DB/WAL/실패 응답·완료 Run/target diff byte 불변, 합성 fixture의 README 불변. 소유 App/browser는 강제 종료 없이 정리했다. 과거 task7/task8 fixture는 이미 삭제돼 동일 state 재관찰은 불가능했으며 새 fixture와 과거 증거를 구분한다.
- 실제 모델 UI confirm-click은 새로운 유료 Run이 필요해 현재 금지 상태다. 추가 전 경로 수용을 위해 새 Run을 허용할지는 사용자 결정이며 새 preview 승인·token hard bound 한계를 먼저 해결해야 한다. F1 감사 완료/F2 ACCEPT를 유지하고 F3/전 경로 F4 CLOSED는 선언하지 않는다. 같은 FINAL-HANDOFF.md와 f1-f4-audit-final.md에 항목별 가능/유료/결정/기술적 불가 분류를 기록했다.
- 최종 추가 관찰 독립 리뷰 ACCEPT: 8 cases/38 captures와 대표 PNG 6장을 확인했고 승인 패널 가림 보완을 수용했다. 국소 키보드 확인으로 한정하며 전체 접근성 감사로 확대하지 않는다. 최종 보호 해시 PASS 및 소유 PID 79개/합성 process group 29개 잔존 0이다.

## 2026-10-02 KST — 실제 UI 확인부터 완료·재접속까지 수용 검증

- 재개 범위: 중단 지점부터 계속 진행하라는 소유자 지시를, 앞서 설명한 별도 깨끗한 checkout·동일 내용의 검증 파일·새 파일시스템 등록 범위로 해석해 진행했다. 기존 성공·실패 결과와 DB/WAL은 보존했다. baseline `b7954d94`의 여섯 oracle 파일을 그대로 사용했으며, Goal·허용 Settings 파일·수락 기준·`codex-lb/gpt-6-astra`·Run당 4 workers/100,000 reported tokens/retries 0은 바꾸지 않았다.
- 새 기준 검증: strict 등록의 11개 source bytes 일치와 single-link 조건을 확인했다. 동일한 filtered environment에서 실제 연결·단절을 거친 stale-configuration 검사만 11개 잔존 필드로 실패했고, web-controls는 통과했다. 준비·정리 실패를 증상 재현으로 취급하지 않았다.
- 실제 사용 중 수정한 결함: App의 10초 응답 한도가 Runtime의 60초 유한 checkout 수집보다 짧아 task 생성과 준비가 `INTERNAL_ERROR`로 끝났다. `ControlTransport.ts`에서 checkout/prepare/confirm만 70초, 나머지는 10초로 맞췄다. timeout 뒤 요청 상관관계와 재전송 금지는 유지했다. 기존 oversized UTF-8 회귀가 발견한 오류 분류도 Schema 코덱 기반 선행 크기 검사로 수정했으며 32,768-byte 한도는 그대로다.
- 회귀: 실제 child 응답을 Deferred/TestClock으로 제어하는 7개 경계 사례를 추가했다. 이전 코드의 checkout 및 prepare/confirm 60초 응답 거절을 RED로 보존했고, 70초 만료·늦은 동일 응답·일반 snapshot 10초·중복 전송 방지를 함께 검증했다. 기존 초과 요청 assertion은 바꾸지 않았다.
- 실제 UI 실행: 저장된 분석 메시지를 byte-identical로 재사용했고 재분석은 0회다. 같은 thread의 새 task `caf2b2ef-25ce-4e18-ba2d-a29da150ac60`, execution `864ddcad-0b63-4ab4-a9bb-92d73a9458fe`의 미리보기를 확인한 뒤 실제 checkbox와 `Confirm Runtime implementation` 버튼을 한 번 조작했다. 직접 confirm RPC로 대체하지 않았다.
- 현재 수용 결과: Run `0624b5d6-6561-4555-82e9-aee3833909e2`는 Kernel COMPLETED, 2 criteria MET, 독립 Reviewer PASS, SELF_CHECK/TEST의 두 strict 검사 4 PASS, cleanup CONFIRMED다. Developer/Reviewer 2 workers, 78,212 reported tokens(캐시 포함), revision retry 0이며 예산 초과가 없다. Run 생성부터 최종 갱신까지 232.769초다. 금전 비용이나 회사 생산성 개선을 주장하지 않는다.
- 실제 화면: 같은 대화에서 criteria/checks/changed-path 증거를 열었다. 1280/375 px에서 원래 문제의 verified 표시, 정리 확인, 가로 overflow 0을 확인했다. 소유 서버 종료 시 historical/unverified 및 제어 비활성화, 같은 DB 재시작·새 증거 조회 후 fresh verified 복원을 확인했다. Run/admission 각각 1개, Runtime 상태 SHA-256 `99bf481ad0df506cc5f3d1fb9351bdd3d73eaf029b12dfbc261358d6951d2561`과 model diff가 재접속 전후 동일했다.
- 최종 현재 검사: Runtime 9 files/211 PASS, SDK 1 file/7 PASS, App 11 files/462 PASS(전송 64 포함), 외부 driver 38 PASS. Runtime check:ci/build:offline, App server/web typecheck·scoped fmt/lint·t3 production build 모두 exit 0. 반복 결과는 합산하지 않는다. 기존 Effect suggestions와 미수정 provider-reactor 테스트의 unused-parameter 경고 8개는 남겼다. LSP의 일부 fresh 진단은 timeout/No Project였으며 실제 패키지 타입 검사는 통과했다.
- 정리·보존: 소유 App/Chromium과 포트를 종료하고 browser profile·임시 홈·캐시를 제거했다. 초기 monitor 만료로 남은 소유 App은 캡처된 PID만 정상 종료하고 별도 실패/복구 영수증을 보존했다. 재검토할 새 target·대화 DB·실제 worker 증거는 외부 evidence에 남겼다. 원래 205개 변경의 기존 내용, 보호 파일 13개와 실패 identity 7개를 보존하고 이번 두 전송 파일과 이 append를 별도로 기록했다.
- 근거: `/Users/kangjingoo/.omo/evidence/weavra-project-problem-cycle/resumed-20261002/`의 `runtime-result.json`, `ui-confirm-actions.json`, `reconnect.json`, `actual-usage-ledger.json`, `cleanup.json`, `self-review.md`, 최종 gate logs. 이전 F1/F2 및 합성 실패 corpus의 역사적 근거와 이번 실제 UI 실행을 구분한다. 남아 있던 실제 UI confirm 경로는 이번 웹 수용 범위에서 검증됐다.
- 인계 한계: 일반 `Fix` 분류 확대, 전체 저장소 CI, 설치형 Electron/모바일, 회사 배포는 이번 결과가 아니다. HEAD `d73b3d1c`에는 checkout wire 계약이 없고 이번 수정은 기존 미커밋 기능에 의존하므로, 이전 변경을 임의로 stage하지 않고 추가 수정도 미커밋 보존한다. staging/commit/push/merge/deploy는 하지 않았다.

## 2026-10-03 KST — 소유자 승인에 따른 problem-cycle 커밋·푸시

- 소유자가 검증 완료 뒤 커밋·푸시를 명시적으로 요청했다. 이전 미커밋 보존 상태는 위 역사적 결과이며, 이번 요청으로 검증된 통제 작업 기능과 직접 의존성을 발행한다.
- 작업 브랜치는 `feat/problem-cycle`이다. Runtime/App의 wire 계약·실행/소유권·UI 소비자는 함께 빌드돼야 하므로 제품 코드·직접 테스트·통합 하네스를 하나의 기능 단위로 묶고, 운영/계약/검증 문서는 별도 커밋으로 분리한다.
- 발행 전 기존 검증 해시와 원본 보존 검사를 다시 확인했다. 새 모델 호출이나 테스트 결과를 만들지 않았으며 위 10월 2일의 실제 UI 수용·최종 검사 결과를 근거로 사용한다. 문서의 현재 상태 설명은 실제 UI 확인 검증 완료에 맞게 정정했다.
- `.pi-subagents/`의 로컬 작업 자료, 외부 증거·스크린샷·개인 실행 홈, 별도 모델 결과 checkout은 제외한다. 훅을 우회하지 않으며 원격은 `origin`의 새 기능 브랜치만 대상으로 한다. main/devlop 갱신, PR, merge, deploy는 범위 밖이다.
- 커밋 hash와 푸시 종료·원격 SHA 일치는 외부 `publication-result.json`에 기록한다. 이 항목 자체는 아직 원격 CI 성공을 주장하지 않는다.

## 2026-10-15 KST — 미설정 프로젝트의 통제 작업 오류 수정 완료

- 목적/상태: 설치형 0.0.42에서 설정 없는 Git 프로젝트의 `Start controlled task`가 실행 승인 불확실성을 잘못 안내한 원인을 소스에서 수정하고 집중 검증했다. 설치 패키지 배포 완료를 뜻하지 않는다.
- 원인: `HostControlBridge.configuration()`이 `loadRuntimeConfig`의 `missing`을 다른 읽기/파싱 실패와 함께 `CONTROL_UNAVAILABLE`로 바꾸고, `TaskCoordinator.checkout()`이 모든 거부를 `TARGET_CHANGED`로 바꿨다. 웹의 일반 오류 안내는 이미 실행이 승인됐을 가능성을 표시했다. 실제 stdio RED에서 기대 `PROJECT_NOT_CONFIGURED`, 실제 `CONTROL_UNAVAILABLE`을 확인했다.
- 변경 파일:
  - `runtime/pi/packages/company-runtime/src/{host-control.ts,host-control-protocol.ts}`: missing만 새 오류로 구분한다. 잘못된 설정/읽기 실패의 기존 거부와 capture 중 설정 변경의 `CONFIG_CHANGED` 검사는 유지한다.
  - `app/t3code/packages/contracts/src/{weavraControl.ts,weavraTaskRpc.ts}`: 독립 wire 정의와 task RPC 오류 목록에 같은 코드를 추가한다. 중복 프로토콜을 병합하지 않는다.
  - `app/t3code/apps/server/src/weavra/TaskCoordinator.ts`: 새 코드를 생성 전에 전달한다. 실제 checkout/config 변경의 `TARGET_CHANGED`는 유지한다.
  - `app/t3code/apps/web/src/components/chat/useWeavraTask.ts`: 설정 미완료, 필요한 `.ai/config.yaml`, `docs/operations/LOCAL_TEAM_PILOT.md`, `weavra project init --config <reviewed-config.yaml>`, 기존 Project Settings의 Workflow control 위치를 안내한다. 설정 UI가 자동 초기화를 제공한다고 주장하지 않는다.
  - `runtime/pi/packages/company-runtime/test/{host-task-binding.test.ts,host-rerun.test.ts}`, `app/t3code/apps/server/src/weavra/TaskCoordinator.test.ts`, `app/t3code/apps/web/src/components/chat/useWeavraTask.test.tsx`: 설정 부재/잘못된 설정 구분, 상태·writer·admission 미생성, 서버 task/ownership 미저장·prepare/confirm 미전송, 변경 오류 유지, 웹 표시·재전송 없음 회귀를 추가했다. 공유 로더를 사용하는 기존 rerun 거부 assertion은 더 구체적인 새 코드로 갱신했다. 테스트를 삭제하거나 약화하지 않았다.
- 현재 명령 환경: 모두 지정 worktree에서 `PATH=/Users/kangjingoo/.omo/evidence/weavra-resume-20261015/tools:/Users/kangjingoo/.nvm/versions/node/v24.19.0/bin:/opt/homebrew/bin:/usr/bin:/bin`을 사용했다.
- 현재 검증과 실제 결과:
  - `runtime/pi/packages/company-runtime`: `node ../../node_modules/vitest/dist/cli.js --run test/host-task-binding.test.ts -t 'refuses checkout with'` — 수정 전 RED, exit 1(미설정 1 FAIL, 잘못된 설정 1 PASS, 필터 밖 34 skipped). 같은 파일 전체 `node ../../node_modules/vitest/dist/cli.js --run test/host-task-binding.test.ts` — 수정 후 36 PASS, exit 0.
  - `runtime/pi`: `./node_modules/.bin/biome check --error-on-warnings .` — exit 0, 1,544 files, 수정 없음. 다른 미커밋 파일을 포맷하지 않음을 먼저 확인한 뒤 `npm run check` — exit 0, Biome 수정 없음, dependency/import/entry graph/shrinkwrap/install-lock/type/browser smoke 모두 통과.
  - `runtime/pi/packages/company-runtime`: `node ../../node_modules/vitest/dist/cli.js --run test/host-rerun.test.ts` — 20 PASS, exit 0.
  - `app/t3code`: `pnpm --filter t3 test src/weavra/TaskCoordinator.test.ts` — 84 PASS; `pnpm --filter @t3tools/web test src/components/chat/useWeavraTask.test.tsx` — 30 PASS; `pnpm --filter @t3tools/contracts test src/weavraTask.test.ts` — 20 PASS. 모두 exit 0이며 기존 계약 테스트가 새 Runtime/task 오류의 encode/decode도 검증한다.
  - `app/t3code`: `pnpm --filter @t3tools/contracts typecheck`, `pnpm --filter t3 typecheck`, `pnpm --filter @t3tools/web typecheck` — 모두 exit 0. 기존 Effect suggestion은 보존했고 오류로 숨기지 않았다.
  - `app/t3code`: `pnpm exec vp lint packages/contracts/src/weavraControl.ts packages/contracts/src/weavraTaskRpc.ts apps/server/src/weavra/TaskCoordinator.ts apps/server/src/weavra/TaskCoordinator.test.ts apps/web/src/components/chat/useWeavraTask.ts apps/web/src/components/chat/useWeavraTask.test.tsx` — exit 0, 경고/오류 없음. 같은 경로의 `pnpm exec vp fmt --check ...`는 새 테스트의 긴 줄 때문에 처음 두 번 exit 1이었으며 해당 줄만 apply_patch로 나눠 최종 exit 0을 확인했다. 포맷터 stdin 비교 중 잘린 읽기 입력으로 발생한 파싱 실패는 전체 파일을 나눠 읽어 해결했다.
  - 변경 TypeScript 10개 파일의 LSP error 진단 없음. `git diff --check` exit 0. 이번 집중 테스트 최종 합계는 5 files/190 PASS이며 역사적 기록과 합산하지 않는다.
- 한계/다음 단계: 실제 설치형 Electron 화면·패키지 빌드·설치와 전체 저장소 CI는 실행하지 않았다. 배포 시 함께 변경된 Runtime/App을 반영해야 한다. 실제 모델·인증·유료 추론은 호출하지 않았으며 `~/Applications`, 실제 `~/.weavra`는 건드리지 않았다.
- 보존/커밋 상태: 기존 dirty detached worktree의 변경을 그대로 두고 위 파일과 이 기록만 수정했다. 의존성 추가, reset/checkout/stash/clean/add/commit, 설치·배포 없음.

## 2026-10-15 13:34 KST — 앱 내 프로젝트 설정 및 .ai clean 예외 구현 완료

- 목적/상태: `PROJECT_NOT_CONFIGURED` 이후 사용자가 커밋 없이 앱에서 검토된 프로젝트 설정을 저장하고 통제 작업을 시작하도록 구현했다. 지정된 `omo-user-flow-20261003` dirty detached worktree에서만 제품 코드를 수정했고 직전 오류 구분 수정과 다른 기존 변경을 보존했다. 설치·배포 완료 선언이 아니다.
- 소유자 범위 변경 반영: 초기의 `.ai/config.yaml` 한 파일 예외 대신 **루트 `.ai/` 전체**를 clean 검사에서 제외한다. 별도 우회 검사를 만들지 않고 기존 `cleanStartBlockers`/공유 collector를 수정했으므로 checkout identity, prepare/confirm/admission의 workspace open, doctor와 rerun leftovers가 같은 규칙을 사용한다. `.ai-other/`, 중첩 `nested/.ai/`, 다른 수정·미추적 파일 및 `.ai/`로 이동한 파일의 원래 경로는 여전히 거부한다.
- 증거 설계 결정: 기존 내용 기반 `.ai/config.yaml` 수집을 유지했다. 다른 `.ai/` 내용은 worker diff에서 제외해 Runtime 자신의 state/cache 기록이 실행 증거를 무효화하지 않도록 했다. 설정 원문은 workspace digest와 보호 파일 diff에 남으므로 실행 중 바뀌면 안전한 worker 변경으로 인정되지 않는다. 독립된 정규화 configDigest와 `assertCurrent` 재읽기는 그대로이며 의미가 달라진 설정의 preview 이후 확인은 `CONFIG_CHANGED`다. confirm 이후 model 초기화 장벽에서 설정을 바꾼 경우에도 provider 사용/Run 생성 전에 실패한다. 이 시점의 기존 admission 공개 결과는 `START_FAILED / STALE_PREPARATION`이며 내부 `CONFIG_CHANGED`를 새 receipt 코드로 바꾸지 않았다. Git HEAD/index/config identity 결합과 canonical Runtime 상태의 Git 추적 금지는 유지한다. 따라서 `.ai/`의 staged index 변경도 이미 동결된 Git identity를 우회하지 못한다.
- 쓰기 경계: clean 예외는 권한 부여가 아니다. 기존 Policy는 `allowed_paths`에 `.ai`가 들어가도 `.ai/config.yaml`, state 및 임의 하위 경로의 worker write/edit를 DENY한다. 병렬 claim 이미지 수집에서도 `.ai/` 전체를 거부한다. 설정 초기화 및 Runtime 소유 state writer 외의 worker 권한을 추가하지 않았다.
- 앱/Runtime 경계: `orchestration:operate`가 필요한 `weavra.projectSetup` RPC는 scope selector와 검토한 YAML만 받는다. 서버가 기존 ownership 서비스로 실제 checkout을 해석하고 targetDigest를 draft/save에 결합하며, `withFreshOperation`으로 충돌하는 쓰기를 거부한다. `T3_WEAVRA_CONTROL=1` 및 서버 설정의 절대 `T3_WEAVRA_EXECUTABLE`만 사용해 고정 `project draft --json` 또는 `project init --stdin --json`을 실행한다. RPC의 launcher executable/cwd/argv/env 주입은 거부한다. YAML은 stdin, 응답은 제한된 JSON이며 stdout 크기·시간·UTF-8·스키마와 반환 종류를 검사한다. App에서 Runtime 소스를 import하지 않았고 doctor/설정 JSON 정의는 의도적으로 별도 복사했다.
- 초기화/초안: 파일을 받던 `initProject`와 앱 stdin 입력이 같은 `initProjectYaml`의 검증·exclusive temporary inode·atomic no-replace hardlink 경로를 사용한다. 기존 파일·symlink·writer lock 거부를 보존했고 기존 config를 덮어쓰지 않는다. 모델 호출 없이 Node package scripts test/lint와 lockfile package manager, Python pyproject/pytest, Go, Rust/Cargo, Godot 및 generic을 감지한다. 허용 경로는 실제 루트 항목 중 보호/숨김/생성/의존성 경로와 링크를 제외한 literal 후보다. Godot/generic 등 안전한 check 근거가 없으면 checks를 비우며 명령을 만들지 않는다. SDK provider/model은 임의 선택하지 않고 빈 값으로 두어 초안 그대로는 parse/save가 실패한다. schema가 checks를 선택적으로 허용하므로 모델만 채우고 checks 없이 저장하면 doctor가 `REQUIRED_CHECK_MISSING`을 반환한다.
- UI: 기존 카드의 오류 상태에서 `Set up this project`를 열고 편집 가능한 YAML·검토 체크박스·Save/Cancel을 제공한다. 편집하면 검토 동의가 해제되고 자동 저장/자동 task 생성은 없다. 저장 뒤 기존 project doctor의 READY 또는 blockers를 표시하며 사람이 `Start controlled task`를 다시 누른다. 연결/대상 변경 뒤 늦게 도착한 응답은 반영하지 않는다. 모바일 네이티브 코드는 변경하지 않았다.
- 변경 파일(이번 작업분만; Git diff에는 선행 변경도 포함됨):
  - Runtime: `runtime/pi/packages/company-runtime/src/{workspace.ts,launcher-project.ts,project-draft.ts}`, `test/{project-setup.test.ts,project-setup-binding.test.ts,host-rerun.test.ts}`.
  - App contracts/client: `app/t3code/packages/contracts/src/{weavraProjectSetup.ts,index.ts,rpc.ts}`, `packages/client-runtime/src/state/weavraTaskRpc.ts`.
  - App server: `app/t3code/apps/server/src/weavra/{ProjectSetup.ts,ProjectSetup.test.ts}`, `src/auth/RpcAuthorization.ts`, `src/ws.ts`.
  - App web: `app/t3code/apps/web/src/components/chat/{WeavraProjectSetup.tsx,WeavraProjectSetup.test.tsx,WeavraTaskCard.tsx,useWeavraTask.ts}`.
  - 통합/문서: `scripts/run-problem-cycle-integration.mjs`, `docs/architecture/BOUNDARIES.md`, `docs/operations/LOCAL_TEAM_PILOT.md`, 이 기록.
- 최종 명령 환경: `export PATH=/Users/kangjingoo/.omo/evidence/weavra-resume-20261015/tools:/Users/kangjingoo/.nvm/versions/node/v24.19.0/bin:/opt/homebrew/bin:/usr/bin:/bin` 후 아래 명령을 각 build root에서 실행했다. 설치·의존성 추가·desktop package 빌드는 하지 않았다.
- 현재 Runtime 검증:
  - `runtime/pi`: `./node_modules/.bin/biome check --error-on-warnings .`로 다른 dirty 파일에 자동 수정이 없음을 먼저 확인했다. 새 regex의 불필요 escape info 2개는 apply_patch로 수정했다.
  - `runtime/pi`: `npm run check` — 최종 exit 0, Biome 1,547 files/No fixes applied, dependency/import/entry graph/shrinkwrap/install-lock/type/browser-smoke 통과. 전체 출력으로 확인했다.
  - `runtime/pi/packages/company-runtime`: `node ../../node_modules/vitest/dist/cli.js --run test/project-setup.test.ts test/project-setup-binding.test.ts test/launcher-project.test.ts test/workspace.test.ts test/host-task-binding.test.ts test/policy.test.ts test/host-rerun.test.ts` — 첫 7 files 실행은 213 PASS/1 FAIL. 실패는 기존 rerun leftovers가 `.ai/notes.md`, `.ai/logs/checks.json`을 dirty로 기대하던, 새 소유자 결정과 달라진 assertion이었다. 테스트를 삭제하지 않고 outside 경로 기대와 `.ai`를 commit하지 않아도 clean인 조건으로 갱신했다.
  - 이어 `node ../../node_modules/vitest/dist/cli.js --run test/project-setup.test.ts test/host-rerun.test.ts` — 2 files/41 PASS, exit 0. 나머지 5개 파일의 성공과 합친 고유 최종 결과는 **7 files/214 PASS**이며 반복 실행을 합산하지 않는다. untracked/modified config와 다른 `.ai` 내용, outside dirt/rename, config 내용 digest, preview/confirm 뒤 설정 변경, worker write DENY, 프로젝트별 초안, 동시 publish/no-overwrite 및 실제 CLI stdin/doctor를 검증했다. 전체 vitest suite는 실행하지 않았다.
- 현재 App 검증 (`app/t3code`):
  - `pnpm --filter t3 test src/weavra/ProjectSetup.test.ts src/auth/RpcAuthorization.test.ts src/weavra/TaskCoordinator.test.ts` — 3 files/99 PASS, exit 0.
  - `pnpm --filter @t3tools/web test src/components/chat/WeavraProjectSetup.test.tsx src/components/chat/WeavraTaskCard.test.tsx src/components/chat/useWeavraTask.test.tsx` — 3 files/61 PASS, exit 0.
  - `pnpm --filter @t3tools/contracts test src/weavraTask.test.ts` — 1 file/20 PASS, exit 0. App 고유 최종 합계 **7 files/180 PASS**.
  - `pnpm --filter @t3tools/contracts typecheck`, `pnpm --filter @t3tools/client-runtime typecheck`, `pnpm --filter t3 typecheck`, `pnpm --filter @t3tools/web typecheck` — 각각 최종 exit 0. 새 Node path import 진단은 Effect Path로, 테스트의 연속 Layer provide 경고는 단일 provide로 고쳤다. 초기 chained 검사 한 번은 PATH를 첫 명령에만 적용하여 monitor deadline에 종료됐고, export PATH로 전 명령을 고정한 최종 검증과 구분한다. 기존 무관한 Effect suggestions는 보존했다.
  - `pnpm exec vp fmt --check packages/contracts/src/weavraProjectSetup.ts packages/contracts/src/index.ts packages/contracts/src/rpc.ts packages/client-runtime/src/state/weavraTaskRpc.ts apps/server/src/weavra/ProjectSetup.ts apps/server/src/weavra/ProjectSetup.test.ts apps/server/src/auth/RpcAuthorization.ts apps/server/src/ws.ts apps/web/src/components/chat/WeavraProjectSetup.tsx apps/web/src/components/chat/WeavraProjectSetup.test.tsx apps/web/src/components/chat/WeavraTaskCard.tsx apps/web/src/components/chat/useWeavraTask.ts` — 최종 exit 0, 12 files. 같은 12개 경로의 `pnpm exec vp lint` — 최종 exit 0, 경고/오류 없음. 포맷 수정은 stdin 출력 비교 후 apply_patch만 사용했다.
  - `pnpm --filter @t3tools/web build` — exit 0, 6,097 modules, 18.85초. 기존 chunk-size 경고는 보존했다. 통합 script는 빌드를 하지 않으므로 현재 web bundle을 명시적으로 재빌드했고 Runtime의 기존 SDK build/offline artifact와 소스 launcher를 사용했다. desktop 빌드/설치는 실행하지 않았다.
- 현재 실제 경계/UI 검증 (저장소 루트, 위 PATH 및 `WEAVRA_CHROMIUM='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'`):
  - `node scripts/run-problem-cycle-integration.mjs --case=dirty-state --evidence-dir=/Users/kangjingoo/.omo/evidence/weavra-resume-20261015/setup-feature-dirty-state` — exit 0, `FOCUSED_PASS`. 다른 미추적 파일 보존, task/Run/admission/worker 0, 자동 정리 없음, 소유 App/Runtime 종료 및 fixture 삭제를 확인했다.
  - `node scripts/run-problem-cycle-integration.mjs --case=project-setup --evidence-dir=/Users/kangjingoo/.omo/evidence/weavra-resume-20261015/setup-feature-ui` — exit 0, `FOCUSED_PASS`. 실제 버튼/편집기/검토/Save/doctor/새 task 생성, 읽기 전용 principal의 setup RPC 거부, 기존 config overwrite 거부, 미추적 config와 Git HEAD 불변, 모델 요청 0을 확인했다.
  - 같은 project-setup case의 `--evidence-dir=/Users/kangjingoo/.omo/evidence/weavra-resume-20261015/setup-feature-ui-actions`는 disabled Save의 `pointer-events:none`을 가림으로 오인한 hit-test 때문에 FAIL했다. 직접 캡처에서 버튼이 가려지지 않음을 확인하고 action row의 hit target을 검사하도록 보정했다. 설정을 아직 저장하지 않은 실패 fixture도 cleanup snapshot이 표현할 수 있도록 config 부재를 해당 case에서만 null로 기록했다. 실패 evidence는 남겼으며 종료된 소유 임시 fixture는 별도로 정리했다.
  - 최종 `node scripts/run-problem-cycle-integration.mjs --case=project-setup --evidence-dir=/Users/kangjingoo/.omo/evidence/weavra-resume-20261015/setup-feature-ui-final` — exit 0, `FOCUSED_PASS`. 1280/375 px, light/dark의 missing/review/ready와 review 하단 action 캡처 16개, 가로 overflow 0 및 Save/Cancel 접근성을 확인했다. 실제 App→고정 launcher→atomic publish→doctor 결과를 사용했으며 모형 UI가 아니다. 소유 browser는 강제 종료 없이 종료했고 최종 fixture cleanup 실패 0이다. 초기/최종 focused 결과를 full corpus PASS나 모델 품질 검증으로 확대하지 않는다.
- 추가 검사/한계: `node --check scripts/run-problem-cycle-integration.mjs`, `git diff --check` exit 0. workspace.ts LSP 오류 없음; 다른 변경 파일의 fresh LSP는 일부 3초 timeout이므로 무진단으로 주장하지 않으며 실제 build-root 타입 검사 성공을 근거로 한다. 전체 CI, 설치형 Electron, 모바일 네이티브, 다른 OS, 실제 모델 인증/유료 추론은 검증하지 않았다. 초안 탐지는 루트 manifest 기반이고 프로젝트별 명령·모델·sandbox 선택은 사람의 검토가 필요하다. 기존 config 편집/덮어쓰기는 제공하지 않는다.
- 보존/커밋/다음 단계: 지정 worktree의 detached HEAD `c9068f96`, staged 파일 0을 확인했다. 기존 변경을 reset/checkout/stash/clean/add/commit하지 않았고 원본 작업 기록·`~/Applications`·실제 `~/.weavra`·사용자 프로젝트를 수정하지 않았다. 다음 배포 시 함께 바뀐 Runtime/App을 반영해야 하며 현재 결과는 소스 구현과 격리 검증 완료다.

## 2026-10-15 14:46 KST — Weavra UI 한국어 전환·로그인 프로바이더 기준 모델 추천 (중단 작업 인계 완료)

- 목적/상태: 이전 작업자가 provider usage limit으로 편집 도중 중단한 작업을 이어받아 완료했다. 소유자가 한국어만 읽으므로 Weavra 전용 UI 문구를 한국어로 바꾸고, 프로젝트 설정 초안의 모델 프로필을 앱에 로그인된 프로바이더 기준으로 미리 채우며, 영어 문구에 의존하던 기계 소비 값(테스트·corpus 셀렉터)을 안정적인 data 속성으로 옮겼다. 지정된 `omo-user-flow-20261003` dirty detached worktree(HEAD `c9068f96`)에서만 수정했고 설치·배포는 하지 않았다.
- 인계 시 발견한 반쯤 끝난 상태(`docs/WORK_LOG.md` mtime 이후 수정 파일 28개 기준):
  - Runtime `project-draft.ts`가 프로젝트 종류를 `"노드"`로 바꿨지만 테스트는 `["Node"]`를 기대했다. 고유 명사는 유지하는 규칙으로 `Node`로 되돌리고, 웹 표시에서만 `Generic`을 `일반`으로 라벨링했다.
  - Runtime `project-models.ts`(신규)가 `ReadOnlyAuthStorage`로 Runtime `auth.json`을 읽어 자격 증명 메타데이터를 draft에 실었고 coding-agent 소스를 상대 경로로 직접 import했다. "자격 증명 파일을 읽지 않는다"는 요구와 충돌해 설계를 바꿨다(아래).
  - 웹 컴포넌트는 대부분 번역돼 있었으나 `"none"`·`"required"`·`"optional"`·`"unknown"`·`"unavailable"`·`"UNKNOWN"`·`"Stopping"`·`"Read N개"`·`"task"/"tasks"`·`File`·`NOT EXPOSED` 등 조각과 `작업 N title/goal`, `작업 N claim N operation/path` 같은 혼합 aria-label이 남아 있었다. 모두 한국어로 맞췄다.
  - 웹 테스트 6개 파일(197개 중 106개 실패)과 corpus 스크립트는 아직 영어 문구를 기대하고 있었다.
- 모델 추천 설계(최종):
  - Runtime `project draft --json`은 `modelAvailability.providers[]`에 **정적 카탈로그만** 보고한다(`InMemoryCredentialStore`+`InMemoryModelsStore`, `allowModelNetwork: false`, `refreshOnCreate: false`). 자격 증명 파일·네트워크·모델 호출이 없고, 보고 대상은 `openai-codex`뿐이며 `anthropic`은 목록에 넣지 않는다.
  - 서버 `ProjectModelRecommendation.ts`는 App이 installed·enabled·available·authenticated로 보고한 프로바이더 중 Runtime 대응이 있는 드라이버(현재 `codex → openai-codex`)만 후보로 삼고, 그 프로바이더가 보고한 모델 중 Runtime 카탈로그에 있는 모델만 쓴다. 결정 규칙: 후보는 Runtime 프로바이더 ID → 인스턴스 ID 오름차순이고 첫 번째가 `selected`, 나머지는 `alternatives`; 구현 모델은 App 기본 모델, 없으면 slug 오름차순 첫 번째; 검토 모델은 Runtime이 reasoning으로 표시한 첫 후보, 없으면 구현 모델. 후보가 없으면 YAML을 비워 둔다. `claudeAgent`는 매핑에 없어 App의 Claude 채팅 로그인이 Runtime `anthropic` 프로필로 번역될 수 없고, 감지되면 `anthropicOmitted: true`로만 보고한다.
  - 웹 `WeavraProjectSetup.tsx`는 "로그인된 프로바이더 기준 추천" 블록(규칙 설명·대안 목록)과 항상 보이는 안내 "Claude 구독 로그인은 Runtime 작업에 자동 추천하지 않아요. Anthropic은 API 키 방식으로만 직접 설정할 수 있어요."를 표시하고, 추천 YAML은 저장 전에 편집할 수 있다.
  - Anthropic 구독 OAuth 도달 경로: `runtime/pi/packages/ai/src/auth/oauth/anthropic.ts`는 `packages/ai/src/auth/oauth/load.ts:33`(provider id `anthropic`의 지연 import)과 `packages/ai/src/bun-oauth.ts:13`에서만 참조되며, Runtime 설정의 프로필이 `provider: anthropic`이고 Runtime 자체 자격 증명 저장소에 anthropic OAuth 자격 증명이 있을 때만 사용된다. 추천 경로(Runtime 정적 목록·서버 매핑·UI)는 `anthropic`을 생성하지 않으며 `project-models.test.ts`와 `ProjectModelRecommendation.test.ts`가 이를 검증한다.
- 기계 소비 값: 오류 코드·wire enum·`data-issue-verification`·`data-next-action`·test id는 그대로다. 웹 컴포넌트에 `data-weavra`(controlled-outcome, advisory-context-size, read-selected-message, prepared-snapshot, project-setup-status/-review/-yaml, anthropic-note, model-recommendation)·`data-weavra-action`(start-controlled-task, return-to-free-coding, prepare-handoff, confirm-implementation, prepare-new-snapshot, refresh-task-state, recover-interrupted-task, stop-controlled-task, include-selected-finding, assess-original-issue, load-evidence, reload-evidence-snapshot, set-up-project, save-project-setup, cancel-project-setup, open-controlled-task)·`data-weavra-record`/`data-record-index`·`data-weavra-outcome-freshness`를 추가했고, `scripts/run-problem-cycle-integration.mjs`의 영어 텍스트 셀렉터 전부와 `scripts/problem-cycle-browser.mjs`(`clickAction` 추가)를 이 속성 기준으로 바꿨다. 상태 문구 검사만 한국어 텍스트(`' | 사용자 | '`, `중단을 기록했어요.`, `시작 전 중단`/`소유권 해제됨`, `Run 중단됨`/`정리가 확인되지 않아`)를 쓴다.
- 변경 파일(이번 인계 작업분; Git diff에는 선행 미커밋 변경도 포함됨):
  - Runtime: `runtime/pi/packages/company-runtime/src/{project-models.ts,project-draft.ts}`, `test/project-models.test.ts`; `npm run check`의 Biome이 `src/{launcher-project.ts,project-readiness.ts}`, `test/project-setup.test.ts` 포맷만 고쳤다.
  - App contracts/server: `packages/contracts/src/weavraProjectSetup.ts`(modelAvailability에서 authType/anthropicOmitted 제거, 후보 스키마 공용화), `apps/server/src/weavra/{ProjectModelRecommendation.ts,ProjectModelRecommendation.test.ts}`.
  - App web: `apps/web/src/components/chat/{WeavraProjectSetup.tsx,WeavraProjectSetup.test.tsx,WeavraTaskCard.tsx,WeavraTaskCard.test.tsx,WeavraTaskResult.tsx,WeavraTaskResult.test.tsx,weavraTaskFocus.test.tsx}`, `ChatView.tsx`, `settings/{CapabilityInventory.tsx,CapabilityInventory.test.tsx,WeavraComplex.tsx,WeavraControls.tsx,WeavraControls.test.tsx,WeavraFitness.tsx,WeavraPreflightFailure.tsx,WeavraSettings.tsx}`, `weavraLabels.ts`; 포맷터가 이전 작업자의 `useWeavraTask.ts`, `weavraTaskLogic.ts`, `ProjectSettingsPanel.tsx`도 포맷만 정리했다.
  - 통합: `scripts/run-problem-cycle-integration.mjs`, `scripts/problem-cycle-browser.mjs`, 이 기록.
- 명령 환경: 모든 명령에 `export PATH=/Users/kangjingoo/.omo/evidence/weavra-resume-20261015/tools:/Users/kangjingoo/.nvm/versions/node/v24.19.0/bin:/opt/homebrew/bin:/usr/bin:/bin`을 적용했고 로그는 `/Users/kangjingoo/.omo/evidence/weavra-resume-20261015/korean-ui-logs/`에 남겼다.
- 현재 Runtime 검증:
  - `runtime/pi`: `./node_modules/.bin/biome check --error-on-warnings .`(읽기 전용)로 포맷 오류가 이번 작업 파일 3개뿐임을 먼저 확인한 뒤 `npm run check` — exit 0, Checked 1549 files / Fixed 3 files, dependency·import·entry graph·shrinkwrap·install-lock·tsgo·browser-smoke 통과.
  - `runtime/pi/packages/company-runtime`: `node ../../node_modules/vitest/dist/cli.js --run test/project-models.test.ts test/project-setup.test.ts test/project-setup-binding.test.ts test/launcher-project.test.ts` — 4 files/47 PASS, exit 0(실제 launcher `project draft --json`이 정적 `modelAvailability`를 포함해 `projectTypes: ["Node"]`를 반환함을 포함).
- 현재 App 검증(`app/t3code`):
  - `pnpm --filter @t3tools/web test`(useWeavraTask, WeavraProjectSetup, WeavraTaskCard, weavraTaskFocus, weavraTaskLogic, WeavraTaskResult, weavraTaskResultLogic, WeavraControls, CapabilityInventory) — 인계 직후 기준선 6 files 실패/106 tests 실패 → 최종 9 files/198 PASS, exit 0. 테스트를 삭제·skip하지 않았고 동작 assertion은 유지한 채 기대 문구만 컴포넌트의 한국어로 바꿨다. WeavraProjectSetup에는 추천 블록·Claude 안내의 `data-anthropic-omitted` 표시 테스트를 추가했다.
  - `pnpm --filter t3 test src/weavra/ProjectModelRecommendation.test.ts src/weavra/ProjectSetup.test.ts src/weavra/TaskCoordinator.test.ts` — 3 files/95 PASS; `pnpm --filter @t3tools/contracts test src/weavraTask.test.ts` — 20 PASS.
  - `pnpm --filter @t3tools/contracts typecheck`, `@t3tools/client-runtime`, `t3`, `@t3tools/web` — 모두 exit 0(web은 마지막 표시 보강 후 다시 exit 0).
  - 수정 파일 26개에 `pnpm exec vp fmt --check` — 처음 18개 파일 실패 → 해당 18개만 `pnpm exec vp fmt` 적용 후 exit 0; `pnpm exec vp lint` — exit 0(ChatView.tsx의 기존 `react(set-state-in-effect)` 경고 5건은 Weavra와 무관한 선행 상태).
  - `pnpm --filter @t3tools/web build` — exit 0, 6,098 modules, 16.75초(corpus 실행 전 1회, 설정 대화상자 라벨·정리 상태 라벨 보강 후 2회 재빌드 모두 exit 0).
- 현재 corpus 집중 사례(저장소 루트, 위 PATH와 `WEAVRA_CHROMIUM='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'`, `node scripts/run-problem-cycle-integration.mjs --case=<case> --evidence-dir=/Users/kangjingoo/.omo/evidence/weavra-resume-20261015/korean-ui-<case>`):
  - `project-setup` — exit 0, `FOCUSED_PASS`. 한국어 설정 버튼→초안→검토→저장→doctor 흐름을 data 속성 셀렉터로 통과했고 1280/375 px light/dark 캡처 16장(`korean-ui-project-setup/setup-{missing,review,review-actions,ready}-*.png`). 격리 fixture의 `Fixture Codex` 모델은 Runtime 카탈로그와 겹치지 않아 "추천하지 않았어요" 경로가 표시됐다(선택 경로는 단위 테스트가 검증).
  - `dirty-state` — exit 0, `FOCUSED_PASS`(브라우저 캡처 없음).
  - `normal-success` — exit 0, `FOCUSED_PASS`, 캡처 24장(`korean-ui-normal-success/normal-success-{context,source,focus,completed,symptom-binding}-*.png`).
  - `paged-issue-assessment` — exit 0, `FOCUSED_PASS`, 캡처 4장(`korean-ui-paged-issue-assessment/all-page-{assessment,final-record}-{1280,375}.png`).
  - 네 사례는 설정 대화상자 라벨(승인/파일 지문/문서/대상/검사 조건/설명)과 결과 카드의 정리 상태·검토 결과 라벨 보강 **이전** 번들로 실행했다. 이 변경은 corpus 경로가 검사하지 않는 표시 문구이며 이후 웹 테스트·typecheck·build를 다시 통과시켰다.
- 남은 영어(의도적): T3 일반 chrome(프로젝트 설정의 이름·아이콘·checkout·삭제 섹션, 작성기 placeholder, Add action/Open/Publish repository, 모델·권한 선택, Update Available 토스트, RejectedTurnNotice·breadcrumb aria-label)과 식별자(Run, Runtime, Host, Kernel, Policy, Planner, STANDARD/COMPLEX/QUICK/R3, 오류 코드, 명령어 `weavra project doctor/init`, `.ai/config.yaml`, 모델·프로바이더·Run·revision·digest ID, `models.intents.plan`, Host Unix ms). doctor 진단 `code`와 Runtime이 보내는 일부 `action`은 Runtime 원문 그대로다.
- 한계/다음 단계: 설치형 Electron·모바일·전체 CI·실제 모델 인증은 검증하지 않았다. 추천은 App 프로바이더 보고와 Runtime 정적 카탈로그의 교집합일 뿐 Runtime 쪽 로그인/API 키를 보장하지 않으며 UI가 이를 안내한다. 매핑은 현재 `codex`만이며 다른 드라이버(cursor, grok, opencode, antigravity)는 후보에서 제외된다. corpus 실행 중 Runtime 소스를 건드리지 않았고, crash 등 나머지 사례의 한국어 텍스트 검사는 갱신했지만 이번에 실행하지 않았다.
- 보존/커밋 상태: staged 파일 0, HEAD `c9068f96` 불변, `git diff --check` exit 0. reset/checkout/stash/clean/add/commit, 의존성 추가, `~/Applications`·실제 `~/.weavra`·사용자 프로젝트 수정 없음. 실행 모델: Claude(claude-fable-5-1).

## 2026-10-15 KST — 첫 사용 개선 8개, mass-ulw 구현 진행 중

- 목적/범위: 소유자 Discord1560182932931485737이 승인한 계정 경로·설정 재편집·용량/검사 사전 점검·결과·레이아웃·일반 한국어화·단순화를 작은 quick 단위로 병렬 구현한다. 전면 재작성·모바일·기억 기능·원본 게임 변경·커밋은 범위 밖이다.
- 보존/실행: `first-use-improvements-1552/baseline.patch`와 `baseline-untracked.tar`를 먼저 보존했고, 기존 dirty source가 조사 단계에서 그대로임을 cmp로 확인했다. source 분기와 공통 파일 의존성을 고정했으며 부모만 전역 기록/설치/실사용 검증을 맡는다.
- 현재 기초 변경: Runtime의 공통 등록 검사 명령 거부 함수, `models.claude_code.enabled` 기본 false, 인증 메타데이터별 전송 gate, 제한된 설정 읽기/해시와 기존 writer lease를 사용하는 명시적 CAS 갱신, 유한한 workspace profile 제안, 준비 상태의 shell/inline 사전 거부를 구현했다. CLI·App 폼 연결·공식 SDK 인증 경합 보완은 아직 통합 중이다.
- 부모가 현재 실행한 검증(과거 결과 재사용 아님): company-runtime에서 `node ../../node_modules/vitest/dist/cli.js --run test/policy.test.ts test/config.test.ts test/provider-permission.test.ts`는 3 files/161 PASS, exit0. 사람용 오류 문구 고정 assertion 보정 뒤 provider-permission만 다시 5 PASS, exit0. `--run test/project-config.test.ts test/project-preflight.test.ts test/project-readiness-policy.test.ts`는 3 files/18 PASS, exit0. 반복된 5개를 합산하지 않은 고유 현재 확인은 179개이다. 일부 fresh LSP timeout은 clean으로 주장하지 않는다.
- 발견/보정: 없는 하위 AGENTS.md를 이유로 구현 없이 완료하거나 upstream을 기다리며 완료한 노드는 수락하지 않고 같은 소유자를 재개했다. Runtime 인증 메타데이터 조회와 실제 auth 선택 사이의 경합은 실제 선택 branch에서 종류 제한을 적용하도록 최소 SDK 범위를 확장했다. 코드 없이 안전한 SDK 연결이라고 주장하지 않는다.
- 실행 사고: quick 기본 GPT registry만 확인했으나 초기 locale 조사 하나가 Claude Haiku5.5로 실행돼 19시 전 금지 지시를 위반했다. 발견 즉시 해당 DAG 중단·소유자 보고·실패 기록을 보존했다. 이후 소유자1560192944353443862 지시에 따라 임시 모델 고정 helper를 삭제하고 로그인/전역 모델 설정 실험을 중단했으며, 현재 보이는 모델의 원래 quick 경로만 재개했다. 사고를 이후 성공으로 삭제하지 않는다.
- 남은 검증: 전체 source 통합·부정/회귀 사례·원본과 분리된 실제 게임 복사본 Electron 흐름·현재 화면 독립 검토·Mac 패키지와 설치 확인이 남아 있다. 현재 설치본/제품 전체 수락이나 실제 모델 품질을 증명한 결과가 아니다. staged/commit/push/merge는 하지 않았다.
- 근거/재개: `~/.omo/evidence/weavra-resume-20261015/first-use-improvements-1552/active-checkpoint.json`, 구현 report·부모 테스트 로그·두 DAG 기록을 따른다. 공유 채널에서 받은 회사 사용자 표시 원칙은 참고만 사용했고 회사 원본 자료는 요청하지 않았다.

## 2026-10-15 19:08 KST — 첫 설정 통합 회귀와 화면 단계 착수

- 부모 통합 보정: 기본 증거 프로필이 재편집 중 조용히 확대되던 문제, 삭제한 process check가 YAML에 남던 문제, 명시적 Claude Code 동의 누락, 기존 설정을 새 초안으로 열던 문제를 고쳤다. 공식 SDK 경로는 opt-in을 요구하며 CLI가 자체 인증을 소유한다. 과거 Runtime OAuth 저장을 필수 조건으로 요구하지 않고 API 키 경로의 실제 선택 종류 제한은 유지한다.
- 추가 발견/수정: `doctor --app-json`의 ready=false/exit1을 정상 진단으로 처리한다. 첫 `project init --stdin --json` 응답이 App 계약의 yaml/configDigest를 누락하던 결함은 회귀 RED를 확인한 뒤 제한된 config reader 결과를 응답에 포함해 고쳤다. 초기화 완료는 기존 버튼의 존재가 아닌 `data-result-kind="initialized"` 상태로 확인한다.
- 현재 실제 실행: Runtime `npm run check` exit0(1561 files, fixture 들여쓰기 1개 보정); 계정/프로젝트 focused 9 files/93 PASS, 첫 저장 수정 후 launcher/project-setup 2 files/48 PASS. SDK·planner 관련 별도 부모 확인 5 files/87 PASS; App form/helper/card 3 files/42 PASS 및 web typecheck/build exit0. 중복 테스트 수를 전체 고유 합계로 더하지 않는다.
- 실제 App source + 격리 Chrome `--case=project-setup` a2는 exit0/FOCUSED_PASS다. 명시적 검토 전 무저장·동의 기본 off·기본 증거 프로필·저장·Runtime 초기화·doctor READY·재편집 read·CAS update·stale 거부·기존 파일 무덮어쓰기와 모델 호출 0을 확인했다. 1280/375 px light/dark 캡처 16장은 evidence의 `setup-browser-a2`에 있다. a1의 잘못된 완료 대기 실패 기록은 보존했다.
- 결과·화면은 `dag_61000400-1094-4bda-b9cd-375d67de0f8a`: 독립 quick 5개 → 실패 계약을 소비하는 자동 결과/단순화 2개 → 독립 검증 1개다. 부모는 첫 설정/전체 게임 복사본 검증을 병행한다. 설치본·원본 게임·실제 인증·staged/commit 상태는 변경하지 않았다. 전체 corpus, 최종 화면 검수, 패키지·설치는 남았다.

## 2026-10-15 KST — 결과·화면 DAG 주장 검증과 부모 보완

- DAG 8개 완료 통보를 그대로 수락하지 않았다. 자동 결과 노드는 구현 없이 차단을 보고했고, 독립 검증은 같은 누락과 포맷 실패 6개를 FAIL로 기록했다. 부모가 소스와 산출물을 읽고 포맷 6개를 apply_patch로 보정했다.
- 자동 결과는 새 전송 프로토콜 없이 기존 `RuntimeController.observe`의 canonical 관측을 `ws.ts`의 작업 구독에 연결했다. 기존 2초 스냅샷 수집기를 재사용하며 새 타이머를 추가하지 않았다. 상태 키를 중복 제거하고 기존 task 직렬 reconcile만 호출한다. confirm/cancel/recover 재전송 없이 durable task-set 이벤트로 결과를 전달하고 기존 receipt/cleanup 완료 판정을 유지한다.
- 정상 통합 사례가 task 이벤트를 먼저 구독하고, 수동 reconcile 없이 released 결과를 기다리도록 보강했다. RED는 정확히 automatic canonical task completion 시간 초과였고, 연결 후 실제 App/Runtime GREEN은 FOCUSED_PASS였다. 최신 UI 정상 경로 `current-normal-a3`도 FOCUSED_PASS이며 부모가 목표·계획·결과 기본 화면과 작은 화면의 docked 입력창을 직접 확인했다.
- 현재 부모 실행: App 11 files/446 PASS, server/web typecheck와 web build exit0. Runtime `npm run check`는 1562 files/no fixes 및 모든 하위 정적 게이트 exit0, 실패/checkout focused 7 PASS. App 변경 28개 fmt exit0, lint exit0이나 선행 React·unused import 등의 경고는 보존했다. 공통 헤더 문구 보완 뒤 3 files/103 PASS, OpenInPicker 4 PASS였다. 이후 Sidebar 빈 상태 한국어와 마지막 포맷 보정의 검사는 별도 진행 중이다.
- 결과의 오래된 실패 요약이 재연결·정리·복구의 다음 조치를 덮지 않도록 부모가 우선순위를 고쳤다. 일반 검사 실패를 필수 검사라고 오인하지 않도록 문구도 보정했다. 실제 첫 화면에서 남아 있던 프로젝트 작업 추가·편집기 열기·저장소 게시·맨 아래 이동·빈 프로젝트/대화 문구를 한국어로 보완했다.
- 전체 corpus a1/a2는 접힌 진단의 task ID를 보이기 전에 읽던 검사 동선을 찾아 보정한 실패 기록이다. a3는 정상·권한·용량 설정·변경 충돌·거짓 성공·필수 검사 실패·응답 유실 등 26개 시도까지 PASS였으나 monitor 실행 기한으로 종료돼 전체 PASS가 아니다. 충분한 명시적 실행 기한의 a4가 진행 중이다.
- 격리 Mac zip 빌드는 성공했다. `--skip-build` 재포장은 server/client에 이전 웹 산출물이 남을 수 있어 최종 수락으로 쓰지 않고, 마지막 문구를 포함한 전체 패키지 빌드를 다시 시작했다. 원본 앱은 PID22022로 유지하고 별도 홈·프로필의 검증 앱에서 한국어 첫 실행 3단계와 로컬 프로젝트 추가를 직접 조작했다. 전체 게임 초안은 Godot/2142파일/55504965바이트의 bounded 후보와 좁은 수정 경로를 표시했고, 합성 모델 ID의 명시적 검토 저장까지 확인했다. 검증 앱의 실행 기한 종료로 초기화·재편집·최종 패키지 수락은 아직 남아 있다. 실제 인증이나 모델 요청은 하지 않았다.
- 최종 native QA·독립 gate review·설치·정리는 미완료다. 설치본/원본 게임/git stage·commit·push는 변경하지 않았다. 최신 근거는 `first-use-improvements-1552/parent-phase4-corrections.md`, `current-normal-a3`, `full-corpus-a4`, `native-a2`, `mac-package-final`을 따른다.

## 2026-10-15 KST — 독립 지적 보정·배포 산출물 검증·설치, 마지막 live UI 확인 대기

- 범위: 승인된 8개 첫 사용 개선의 계정/명시적 SDK 경로, 한국어 설정·초기화·재편집, 유한 증거 프로필, Policy 일치 검사, 자동 canonical 결과/원인/다음 행동, docked 입력창, 일반 진입 문구, 목표·계획·결과 기본 화면을 구현했다. 모바일·기억 통합·전면 재작성·실제 모델 품질 평가는 범위 밖이다.
- 단일 독립 검토는 먼저 REJECT했다. 검사 ID 변경의 신뢰 소스/`repairable_exit_codes` 손실, 생략된 sandbox의 disabled→required 변경, 생략된 required=true의 잘못된 표시를 부모가 실제 함수와 Runtime 스키마로 재현했다. 3개 RED 회귀를 고정한 뒤 현재 YAML 노드의 원래 ID로 병합하고 내부 ID를 제거해 저장하며 Runtime 기본값과 UI를 맞췄다. 편집 가능한 ID는 별도 행 토큰으로 관리해 연속 입력 포커스를 유지한다. 중복 ID는 원문이 유지된 invalid draft로 남긴다.
- 수정 후 관련 3 files/49 PASS, web typecheck·해당 파일 lint/fmt exit0(새 경고 없음). 같은 검토자가 49개와 실제 Runtime 스키마 재현을 독립 실행해 B1-B3를 닫고 `independent-gate-followup.md`에 APPROVE했다. 원래 REJECT와 실패 기록은 보존했다. 앞선 Runtime 80개 독립 집중 검사와 부모 정적 게이트 결과는 각 로그의 당시 결과이며 고유 합계로 더하지 않는다.
- 실제 폼 `safe-reedit-browser`와 전체 `full-corpus-reedit-fixed`는 기본값·모델만 수정·연속 ID 입력·신뢰 소스/종료 코드 보존을 실제 CLI 저장 후 Runtime 파서로 확인했다. 전체는 16 groups/30 attempts/30 cleanup PASS다. 별도 설치형 전체 게임 복사본에서도 2,142 files/55,504,965 bytes 후보, 명시적 저장·초기화·doctor·CAS stale 거부·unsafe shell NOT READY·고급 데이터 보존을 확인했다. 합성 STANDARD 확인은 `MODEL_UNAVAILABLE`, Run 0, cleanup CONFIRMED, 소유권 released를 자동 표시했고 게임 성공으로 주장하지 않았다.
- 배포 직전 실제 package export를 확인하니 Runtime 공개 진입점은 `dist/index.js`인데 이전 산출물이 남아 있었다. 동일한 in-memory 소비자 검사는 빌드 전 `Missing expected rejection`으로 실패했다. `packages/ai build:offline`과 `packages/coding-agent build`(CLI 번들 포함)를 실행한 뒤 빈 환경의 실제 공개 dist 검사에서 OAuth 변경 거부, refresh/derive 0, API 키 경로 보존을 확인했다. 소스·실제 자격 증명·lockfile은 바꾸지 않았다. 이 새 산출물의 `full-corpus-compiled-runtime`도 16/30과 모든 정리 영수증 PASS다.
- 설치본: `~/Applications/Weavra.app`, asar SHA256 `d25c6503568f1cff47e90e1d25398753f30b508aebb4cb95872e734a54b73d14`. 원본 앱은 정상 종료 후 `~/Applications/Weavra.backup-20261015T121930Z.app`에 보존했고 이전 asar `fb417778e72a1e2efa6306ade8a4efc2b4dbdcb897b5a32057144712f2614275`와 일치한다. 기존 `Weavra 실행.app`은 수정하지 않았고 그 런처로 설치본이 열려 새 한국어 메인창을 캡처했다. 실제 사용자 DB는 기존 `~/.weavra/app/userdata`를 사용하며 테스트 DB로 교체하지 않았다.
- 정리: 중단됐던 소유 fixture 2개의 canonical 상태를 보존했고, 코드·cwd·포트로 확인한 이전 App 그룹만 종료했다. QA 홈/프로필/클론·중복 앱 복사본·큰 임시 모듈 추적 로그를 제거했다. 현재 정상 사용자 앱과 기존 Dori 수신기는 유지했다. 원본 게임은 clean, HEAD `d56348bdfacfb228410442fc4b51a3f3d9dc2636`였다. 제품 stage/commit/push/merge는 하지 않았다.
- 미완료: 설치된 실제 사용자 대화에서 설정 버튼으로 진입하는 마지막 클릭이 OS 잠금 화면에 차단됐다. 우회 입력을 하지 않았고 G006의 최종 live UI/보고 수락은 아직 닫지 않는다. 소스/격리 패키지 검증을 이 클릭의 실행 증거로 바꾸어 주장하지 않는다. 실제 provider 로그인·유료 추론·게임플레이·remote CI·native mobile은 검증하지 않았다.
- 재개 근거: `~/.omo/evidence/weavra-resume-20261015/first-use-improvements-1552/`의 승인 보고서, `compiled-runtime-deployment.md`, 현재 corpus, 설치 스크린샷, `native-canonical-proof.json`과 `retained-fixture-proof.json`을 따른다. 삭제한 QA 홈 대신 보존된 canonical 증거를 사용하고, 화면 잠금 해제 후 현재 창/프로세스를 새로 관찰한다.

## 2026-10-16 KST — 설치 앱의 마지막 읽기 전용 화면 확인

- 소유자 잠금 해제 메시지 `1560435986771738645` 후 현재 capabilities/windows를 새로 확인했다. 설치 앱의 기존 Greeting 대화를 AX로 선택하고 프로젝트 설정을 열었다. 한국어 설명, 2,142 files/55,504,965 bytes의 bounded-monorepo 제안, 명시적 Claude 미허용, 제한 경로, 검사/격리/프로필 및 고급 YAML을 관찰했다.
- 스크롤 후 검토 동의가 미선택이고 저장이 비활성인 상태, 닫기/시작 버튼과 입력창의 분리를 실제 창에서 확인했다. 폼을 닫기만 했으며 원본 게임의 저장/초기화/실행과 모델 호출은 하지 않았다.
- `shasum -a 256`으로 설치본/백업의 이전 해시 일치를 재확인했다. 원본 `git status --porcelain=v1`은 빈 출력, HEAD는 `d56348bdfacfb228410442fc4b51a3f3d9dc2636`이다. 영수증은 `installed-live-ui-final.json`, 실제 캡처 frame-15~20은 부모 세션 기록이다.
- 이번 후속은 UI 관찰과 보존 확인이며 기존 통합/독립 검사를 다시 실행한 것으로 세지 않는다. 실제 로그인/유료 추론/게임플레이/remote CI/native mobile 및 과거 전체 C08 해결은 주장하지 않는다. 제품 commit/stage/push/merge는 없다.

## 2026-10-16 KST — 비 Git 최초 조회와 자동 설정·프리셋 후속 검증

- 새 범위는 소유자 `1560445224281702402`의 실제 화면 오류/자동 설정, `1560445919105781802`의 밸런스 기본/의도적 속도·품질 변경이다. 프롬프트 A/B 평가는 별도 질문으로 답했으며 인용된 실행 명령을 새 작업으로 실행하지 않았다.
- 실제 Demon은 Git 저장소가 아니었다. 서버 trace5193–5195와 native frame21에서 목록 조회가 실행용 checkout 검증을 호출하고 `WorkspaceOwnershipError`를 `INTERNAL_ERROR`로 포장하는 경로를 확인했다. 목록은 서버 소유 환경/프로젝트/대화 연결만 검증하고 실행의 엄격한 checkout 검증은 유지한다. 회귀 RED 후 Coordinator90 PASS였다.
- 새 초안은 App의 설치·인증된 Codex 모델과 Runtime 정적 목록의 교집합에서 밸런스를 고른다. 속도/품질 후보가 없으면 비활성으로 남기며, 실제 Runtime 인증이나 모델 성능 측정 결과라고 주장하지 않는다. 기존 YAML/CAS digest와 사용자 모델 의도 지정은 보존한다. 초기 조회/선택은 저장이나 모델 요청이 아니며, 명시적 준비 버튼 뒤 저장·초기화·doctor를 이어간다.
- 실제 전체 통합 첫 실행은 재편집 입력이 존재하는 즉시 비활성 입력을 조작한 기존 하네스 경계에서 실패했다. 조회+후보 요청 전체에 busy를 유지하고 하네스는 입력 enabled 신호를 구독하도록 보정했다. 기존 기본값/CAS/연속 ID 입력/포커스/고급 검사 메타데이터 주장은 줄이지 않았고, sleep·재시도·skip은 없다. 보정 후 focused 실제 설정 재편집 및 세 프리셋/비 Git 사례가 통과했고, 최종 `full-corpus-a2`는17 groups/32 attempts/32 cleanup PASS다.
- 최종 집중4 files/60 PASS와 web 타입/lint, server/web 타입, 변경 파일 형식/공백 검사가 통과했다. 중간 검사 집계는 중복되므로 더하지 않는다. 별도 전체 게임 격리 복사본은2,142 files/55,504,965bytes의 bounded-monorepo 후보, 밸런스5.6-sol, 실제 저장·초기화·doctor ready 및 제한 경로를 확인했고 정리했다. 원본 HEAD/status와 복사본 tracked 파일은 변하지 않았으며 모델 호출은0이다.
- App 필수 전체 게이트는 기존 대기열 버튼의 영문 aria-label 검사1개에서 중단됐다(web402 files/5,498 tests PASS,1 FAIL). 컴포넌트는 이미 한국어 라벨을 렌더링하며 해당 컴포넌트/테스트는 이번에 수정하지 않았다. 단독 실행도6 PASS/1 FAIL였다. 기존 추천 테스트의 누락된 workspaceProfile fixture와 LSP fresh-diagnostics timeout도 숨기지 않는다. 실제 타입 명령은 exit0이며 전체 게이트 통과로 바꾸어 기록하지 않는다.
- 최종 빌드는 `mac-package-a5` exit0/ZIP integrity PASS, ZIP SHA256 `378884d5821e8b9584b2e0e7cafcd3aeceb4448953d0fe6abb861f38b7c91ba4`, staged asar `9d56d9e190c491443618d288fb8942ad723824f98835cff53c4b22188bab914f`다. 검토/설치 전이며 현재 사용자 앱은 교체하지 않았다.
- 근거는 `~/.omo/evidence/weavra-auto-setup-20261016/`의 검증 기록, 최종 소스 manifest, 실제 스크린샷13개, focused/full corpus, full-size 영수증이다. 단일 독립 검토 `st_01a1423f`가 진행 중이다. 원본 게임/Demon 소스·실제 자격 증명·전역 라우팅을 바꾸지 않았고 제품 stage/commit/push/merge는 없다.

## 2026-10-16 KST: 이상 상태 계획(weavra-ideal-state-20261016) Runtime·App 구현과 게이트

- 단계/상태: 계획 `.omo/plans/weavra-ideal-state-20261016.md`의 Wave 1~4 구현과 감독자 재검증이 끝났다. 실행 자체는 2026-10-16 계획 수립 뒤 2026-10-17 KST에 이어졌다. todo 22(전체 corpus)와 23(패키지·설치·설치본 QA)은 이 기록을 쓰는 시점에 끝나지 않았다.
- 목적: 첫 사용자가 목표 입력부터 설정, 실패 이해, 완료 인계, 규칙 학습까지 막히지 않게 한다. 정책·검증·완료 권한은 그대로 Runtime/Kernel에 둔다.
- Runtime 변경(상세는 `runtime/pi/docs/WORK_LOG.md` LOG-127, LOG-128):
  - 명사형 목표와 `[읽기 전용]`/`[수정]` 태그 분류(todo 1), doctor/read/draft의 검사별 `checkPolicies`와 수정 제안(todo 2), 실행 가능한 검사 후보 초안과 정책 필터(todo 3), Claude 잠금 회귀 테스트(todo 4).
  - 프로젝트 안 상대 경로 검사 스크립트 해석(todo 28), 실패 Run의 규칙 후보 `facts.candidates`(todo 14)와 확인 시 실제 사실 저장(todo 31), Developer·Reviewer 자문 규칙 패킷(todo 16), 자문 검사 기본 켜짐 `verification.advisory_checks`(todo 25).
  - dirty 거부의 파일 목록 `error.details`(todo 26 Runtime), `project trial-check`(todo 27 Runtime), 웨이브 이전 변경으로 깨진 테스트 정리(todo 29), 전체 게이트 녹색화(todo 20).
- App 변경(`app/t3code`):
  - 애매한 목표의 읽기 전용/수정 선택(todo 7), 설정 화면 검사별 정책 배지와 "허용 형태로 고치기"(todo 8), 결과 화면의 실패 이유와 다음 행동(todo 9), 용어 통일과 한국어화(todo 10).
  - 완료 Run의 "변경 보기"와 PR 설명 초안 복사(todo 12), 보고된 토큰 사용량 표시(todo 13), 규칙 후보 확인/무시 화면(todo 15).
  - dirty 파일 목록과 동의 기반 기준 커밋 RPC `weavra.taskCommitDirtyBaseline`(todo 26 App), 설정 화면 검사 시험 실행(todo 27 App), knip 미사용 export 해소(todo 17), capability harness 한국어 문구 기대 갱신(todo 18), ComposerPrimaryActions 테스트 한국어 라벨 갱신(todo 30).
  - 통합 하네스 `scripts/run-problem-cycle-integration.mjs`에 실제 화면 사례 7개를 더했다.
- 변경 파일: 각 노드 보고서(`~/.omo/evidence/weavra-ulw-20261016/waves/g1~g4/todo-*.md`)에 절대 경로로 남겼다. 주요 파일은 Runtime `packages/company-runtime/src/{execution-contract,classification,project-readiness,launcher-project,project-draft,process-runner,verification,analysis-context,memory-candidates,project-facts,state-store,host-control,host-control-protocol,agent-runner,agent-tools,config,sandbox,workflow,graph,fingerprint}.ts`, App `packages/contracts/src/{weavraProjectSetup,weavraControl,weavraTaskRpc,rpc}.ts`, `apps/server/src/weavra/{ProjectSetup,ProjectDirtyBaseline,TaskCoordinator,ControlTransport,RuntimeController}.ts`, `apps/web/src/components/chat/{WeavraTaskCard,WeavraTaskResult,WeavraProjectSetup,WeavraFactCandidates,useWeavraTask}.tsx|ts`, 루트 `scripts/{run-problem-cycle-integration,capability-app-integration}.mjs`와 각 테스트 파일이다.
- 이번 작업에서 실행한 검증(2026-10-17 KST, 감독자 재실행 포함):
  - G002 Runtime: `npm run check` exit 0. 같은 재실행의 집중 vitest는 32 files 중 2 files/2 tests 실패였고(complex-rerun clean-start, host-capability CT id), todo 29가 테스트 기대를 의도에 맞게 고친 뒤 3 files/55 PASS다.
  - G003 App: web chat·settings, contracts weavraProjectSetup, server ProjectSetup 111 files/1548 PASS, server/web typecheck 0, 변경 파일 lint 0(바뀌지 않은 줄의 선행 경고 2건), web build 0. 금지 문구 rg 0건.
  - G004: Runtime 26 files/652 PASS, `npm run check` exit 0. App은 수정 전 267 files/4054 PASS, 수정 뒤 310 files PASS와 ThreadSettlementReactor 1 file/37 실패였다. todo 32가 이 실패를 macOS `TMPDIR` 심볼릭 링크에 걸리는 기존 realpath 가드 문제로 분류했고 코드는 바꾸지 않았다.
  - G005: `node scripts/validate.mjs pi`는 `TMPDIR`를 realpath로 지정한 실행에서 ALL GATES PASS(exit 0). 첫 재실행은 1건 실패로 exit 1이었다. `node scripts/validate.mjs t3`는 단독 실행 exit 0이고, 앞선 동시 실행의 유일한 실패였던 ElectronWindow import timeout은 단독 2/2 PASS다. `pnpm run knip:check` exit 0(수정 전 exit 1), `node scripts/run-capability-boundary.mjs` `CAPABILITY CROSS-BOUNDARY PASS`.
  - 실제 앱(격리 App·Runtime·Chrome, 스크립트 loopback 모델): check-policy-preflight-a1, goal-mode-choice-fix-a1, failed-result-next-action-fix-a2, completed-handoff-fix-a1, fact-candidate-confirm-a3, dirty-baseline-commit-a4, setup-trial-check-a3 모두 exit 0, `FOCUSED_PASS`. 1280 light/dark와 375 캡처는 `~/.omo/evidence/weavra-ulw-20261016/real-surface/`에 있다. 실패한 이전 시도(a1, a2 등)는 덮어쓰지 않았다.
  - 중간 집계는 서로 겹치므로 합산하지 않는다. 이전 날짜 항목의 결과는 이번에 다시 실행한 것으로 세지 않는다.
- 문제와 해결:
  - Runtime이 `control.hello`에 `factCandidates: 1`을 광고했지만 App 계약에 키가 없어 엄격 디코딩이 연결을 거부했다(`RUNTIME_UNAVAILABLE`). 감독자가 contracts에 capability 키를 추가해 풀었다.
  - 하네스 사례가 카드가 fresh 상태가 되기 전에 눌러 실패했다. 대기 단계만 더했고 assertion은 약화하지 않았다.
  - 규칙 후보 "확인"이 `FACT_SOURCE_UNAVAILABLE`로 늘 거부됐다. `run:<runId>#<candidateId>` 출처를 Runtime이 다시 유도해 검증하게 고쳤다(todo 31).
  - `advisory` 키를 `advisory_checks`로 바꾼 뒤 evals fitness-runner가 옛 키를 써서 설정이 거부됐다. source를 고쳤고, StandardWorkflow 시작 전 configDigest 재검사를 더했다(LOG-127).
- 남은 한계:
  - 유료 모델 실행은 하지 않았다. 모든 테스트는 faux provider나 loopback 모델을 썼다.
  - 전체 corpus(todo 22)와 패키지·설치·설치본 QA(todo 23)는 이 기록 시점에 미완료다.
  - "변경 보기"는 Run 자체의 diff가 아니라 대화(thread) diff 패널을 연다.
  - 확인된 사실이 프롬프트에 projectFacts와 projectRules로 중복해 들어간다.
  - Godot 검사와 상대 경로 검사는 검사 cwd 기준으로 해석되므로 cwd를 바꾼 등록은 따로 확인해야 한다.
  - Claude 비활성 시 한국어 인증 문구가 역할/프로필 이름을 더 이상 밝히지 않는다.
  - `GitWorkspace.inspect` 이름이 다른 의미의 함수와 겹친다.
  - ThreadSettlementReactor 테스트는 macOS에서 `TMPDIR` realpath를 줘야 통과한다.
  - todo 11과 todo 5의 노드 보고서가 없다. todo 11은 감독자가 rg와 테스트로 확인했지만 보고서 자체는 누락으로 남긴다.
- 다음 단계: 전체 corpus 실행, 패키지 빌드 뒤 백업·설치·설치본 네이티브 QA, 위 한계의 후속 정리.
- 커밋 상태: 미커밋. stage/commit/push/stash/checkout/reset은 하지 않았고 worktree는 dirty로 남는다. 자격 증명과 대화 로그는 기록하지 않았다.

## 2026-10-17 KST: F2 게이트 리뷰 비차단 수정(trial-check 동의·writer·sandbox)

- 단계/상태: 완료. 근거: `~/.omo/evidence/weavra-ulw-20261016/F2-gate-review.md` NOTE 1, 3, 4, 5. 상세: `~/.omo/evidence/weavra-ulw-20261016/waves/g5/review-fixes.md`.
- 변경:
  - Runtime: trialCheck가 실제 Run과 같은 보호 경로를 sandbox에 넘기고, writer.lock이 있으면 `TRIAL_CHECK_WRITER_ACTIVE`, 동의가 없으면 `TRIAL_CHECK_CONSENT_REQUIRED`로 실행 없이 거부한다(runtime/pi WORK_LOG 같은 날짜 항목).
  - App: `packages/contracts/src/weavraProjectSetup.ts` trial-check 입력에 `consent: Literal(true)` 필수와 새 오류 코드 2개, `apps/server/src/weavra/ProjectSetup.ts`가 Runtime stdin에 consent를 전달, `WeavraProjectSetup.tsx`는 확인 버튼 경로에서만 consent:true를 보낸다. 동의 없는 요청은 서버 디코딩에서 `INVALID_PAYLOAD`로 거부되고 Runtime을 띄우지 않는다.
- 이번 작업에서 실행한 검증: App vitest 3 files 48 PASS, vp fmt/lint exit 0, server/web typecheck exit 0, web build exit 0, Runtime 2 files 51 PASS, `npm run check` exit 0, 실제 앱 `--case=setup-trial-check` FOCUSED_PASS(`real-surface/setup-trial-check-review-a1`).
- 남은 한계: 유료 모델 실행 없음. 리뷰 NOTE 2, 6-10은 이번 범위가 아니다.
- 커밋 상태: 미커밋. stage/commit/push/stash/checkout/reset 없음.

## 2026-10-17 KST: F4 이상 상태 불일치 수정(todo 33-37)과 knip 수정

- 단계/상태: 완료. 근거: `~/.omo/evidence/weavra-ulw-20261016/waves/g5/F4-ideal-state-fidelity.md`의 MISMATCH 행(IS-3, IS-5, IS-6, IS-7, IS-10)과 같은 폴더 `todo-33.md`~`todo-37.md`. IS-12(설치본 QA)는 todo 38 범위라 여기 포함하지 않는다.
- 변경:
  - todo 33(IS-3, Runtime): doctor/readiness와 trial-check의 검사 정책 판정에 프로젝트 보호 경로(`resolveProjectProtectedPaths` + 지시 파일 경로)를 넘긴다. 실행 시점과 같은 기준이라 보호 경로 cwd 검사는 doctor에서 이미 `CHECK_POLICY_DENIED:<id>`가 된다(runtime/pi WORK_LOG 같은 날짜 항목).
  - todo 34(IS-6, App): 사이드바, 대화 머리글, 작성기·접근/모드 메뉴, checkout 칩·branch 툴바, 오른쪽 패널 탭, Diff 패널, Git 작업, 채팅 타임라인, PR 탭의 사용자 표시 영어 문구를 한국어로 바꿨다. 인벤토리 rg 657줄 → 41줄이고, 남은 41줄은 `Promise<...>` 타입 오탐과 제품·공급자 이름 등 허용 목록이다. 공급자 effort 라벨은 표시 시점에만 번역한다(`traitDisplayLabel`). 테스트는 기대 문구만 바꿨고 약화·삭제는 없다.
  - todo 35(IS-10, App): `WeavraRunGraphPanel.tsx`에서 BLOCKED/FAILED Run의 완료 노드에 실패 요약과 "실패 이유는 결과 화면에서 확인" 버튼을 넣었다. 버튼은 오른쪽 패널을 control 화면으로 연다. 완료 노드가 없으면 그래프 아래에 같은 줄을 한 번 보여 준다. 테스트 `WeavraRunGraphPanel.test.tsx`(신규).
  - todo 36(IS-5, Runtime+App): FAIL 검사 증거에 비밀값을 가린 출력 끝부분(`stderrTail`/`stdoutTail`, 합계 20줄·2048바이트 이하)과 REVISE 검토의 `reviseSummary`(500자 이하)를 더했다. App 계약 `weavraControl.ts`에 같은 선택 필드를 추가했고, `WeavraTaskResult.tsx` 실패 블록이 이를 보여 준다. 서버 코드는 바꾸지 않았다.
  - todo 37(IS-7, Runtime+App): "변경 보기"가 대화 Diff 패널 대신 Run 자신의 변경을 보여 준다. Runtime은 기존 `workflow.evidence`에 읽기 전용 `run-diff` 범주를 더했고, 작업 트리가 기록된 `diffDigest`와 다르면 `DIFF_STALE`, 기준을 재현하지 못하면 `DIFF_UNVERIFIED`, 너무 크면 `DIFF_TOO_LARGE`로 거부한다. App은 계약에 범주와 거부 코드를 더하고 `WeavraRunDiff.tsx`(신규)로 기존 diff 렌더러를 재사용한다.
  - knip: `packages/contracts/src/weavraControl.ts`의 `WEAVRA_RUN_DIFF_FILE_MAX_BYTES`에서 export를 뺐다(파일 안에서만 쓰는 상수).
  - 통합 하네스 `scripts/run-problem-cycle-integration.mjs`: `failed-result-next-action/failed-check-reason`에 출력 끝부분 단언, `completed-handoff`에 Run diff 단언(다른 대화의 파일이 보이지 않음)을 더했다.
- 이번 작업에서 실행한 검증(2026-10-17 KST, 각 노드 보고서 기준):
  - todo 33: Runtime vitest 5 files/82 PASS, biome check exit 0, `npm run check:base` exit 0.
  - todo 34: web typecheck exit 0, 바꾼 127개 파일 vp fmt/lint exit 0(오류 0, 기존 경고 171), 웹 패키지 설정 vitest 407 files/5558 PASS, web build exit 0, `node scripts/run-capability-boundary.mjs` exit 0. 저장소 루트 설정 실행은 5482 tests 모두 통과했지만 ghostty 테스트 파일 3개가 wasm mock 수집 오류로 exit 1이었다(기존 문제, 수정 안 함).
  - todo 35: vitest 2 files/8 PASS, vp fmt/lint exit 0, web typecheck exit 0, build exit 0.
  - todo 36: Runtime company-runtime 전체 104 files/2625 PASS(1 skipped), `npm run check` exit 0, App 5 files/303 PASS, contracts/server/web typecheck exit 0, web build exit 0, 실제 앱 `--case=failed-result-next-action` FOCUSED_PASS(`real-surface/failed-result-tail-a1`).
  - todo 37: Runtime company-runtime 전체 105 files/2630 PASS(1 skipped), `npm run check` exit 0, contracts 66 PASS, web chat 64 files/1031 PASS, server weavra 12 files/322 PASS, typecheck·build exit 0, 실제 앱 `--case=completed-handoff` FOCUSED_PASS(`real-surface/completed-run-diff-a1`).
  - 최종 게이트: `node scripts/validate.mjs pi`는 `waves/g5/validate-pi-r6.log`에서 exit 0(ALL GATES PASS). `node scripts/validate.mjs t3`는 r6 실행이 `pnpm knip:check failed: 1` 하나로 실패했고, 위 knip 수정 뒤 `waves/g5/validate-t3-r7.log`에서 exit 0(ALL GATES PASS)이다.
  - 노드별 집계는 서로 겹치므로 합산하지 않는다. 이전 항목(G002~G005, F2 수정)의 결과는 이번에 다시 실행한 것으로 세지 않는다.
- 남은 한계:
  - 유료 모델 실행 없음. 실제 앱 사례는 스크립트 loopback 모델을 썼다.
  - REVISE 사유는 Runtime·컴포넌트 테스트로만 확인했고 실제 앱 REVISE 사례가 없다. 정책 거부 사유 문구는 아직 증거에 없다.
  - Run diff는 작업 트리가 Run 결과와 같을 때만 보이고, 파일당 한 hunk라 떨어진 두 수정도 한 블록으로 보인다.
  - 그래프 링크는 control 화면을 열지만 실패 블록으로 키보드 포커스를 옮기지 않는다.
  - project draft/read의 검사별 정책 미리보기는 아직 보호 경로 없이 판정한다.
  - 설정·사용량·기기·미리보기·예전 사이드바 등 todo 34 범위 밖 화면의 영어 문구가 남아 있다. 설치본 화면 확인(IS-12)은 하지 않았다.
- 다음 단계: `.omo/plans/weavra-followups-20261017.md`의 A(자문 이상 상태 A-2~A-20)와 B(알려진 한계) 표를 따른다.
- 커밋 상태: 미커밋. stage/commit/push/stash/checkout/reset 없음. worktree는 dirty로 남는다.

## 2026-10-18 KST: GPT 실모델 벤치마크 파일럿(후속 A-11)

- 단계/상태: 파일럿 완료. 소유자 요청(Discord 1561232084956221511) "GPT 모델 붙혀서 실 모델 테스트". 근거: `~/.omo/evidence/weavra-realmodel-20261018/`.
- 변경:
  - `runtime/pi/packages/ai/scripts/generate-models.ts`: models.dev 데이터에 `opencode-go`의 Google API 모델(`gemini-4-argon-contributor`)이 새로 들어와 `npm run build`가 `src/providers/opencode-go.ts`에서 TS2322로 실패했다. `opencodeGoProvider()`는 Anthropic·OpenAI API만 등록하므로 생성 단계에서 `opencode-go`의 `@ai-sdk/google` 모델을 건너뛴다. 생성 데이터(`src/providers/data/`)는 git 무시 대상이라 빌드할 때마다 네트워크에서 다시 받는다.
  - 모델 설정·자격 증명·기본 모델은 바꾸지 않았다.
- 실행한 검증(2026-10-18 KST):
  - `cd runtime/pi && npm run build`: 첫 실행 exit 1(위 TS2322), 수정 뒤 exit 0.
  - `openai-codex/gpt-5.6-sol` 파일럿 10회: 모든 실행이 0.4초 만에 끝났다. pi는 첫 모델 호출에서 ERROR, Weavra는 NOT_STARTED, 토큰 보고 0. 하네스가 원시 오류를 숨겨 원인은 확정하지 못했다. 이 경로의 실행 기록은 `bench/`에 남겼다.
  - `~/.weavra/agent/models.json`에 이미 있는 로컬 중계 `codex-lb`(127.0.0.1:2455, `/v1/models` HTTP 200)로 바꿨다. B01 확인 2회: pi 12.4초·7,397토큰, Weavra 31.5초·33,290토큰, 둘 다 숨은 검사 통과.
  - 파일럿 `codex-lb/gpt-5.6-sol`, pi·weavra × B01, B07, B08, B09, B10, repeat 1(`bench2/benchmark-0eab80f2-e6bb-4553-9429-1f0b8cc73613.json`):
    - pi: 완료 주장 5/5, 숨은 검사 5/5, 거짓 완료 0, 중간 18.0초, 보고 토큰 52,388.
    - weavra: Kernel COMPLETED 5/5, 숨은 검사 5/5, 거짓 완료 0, 중간 36.9초(25.4~40.6초), 보고 토큰 204,613, REVISE 0, 검증 수리 0, 도구 오류 0.
  - A-11(QUICK 수정 1~2분): STANDARD 한 번이 25~41초로 목표 안이다(QUICK 경로 자체는 이 벤치마크에 없어서 STANDARD로 상한을 확인했다).
- 남은 한계:
  - 표본이 작다(과제 5개 × 1회). B07~B10에서 모델이 한 번도 함정에 걸리지 않아 리뷰어가 막을 일이 없었고, 그래서 Weavra의 이점(거짓 완료 차단)은 이 파일럿에서 드러나지 않았다. 비용은 시간 약 2배, 토큰 약 4배다.
  - `openai-codex` 직접 경로가 실패한 원인은 조사하지 않았다.
- 다음 단계: 소유자가 GPT 사용을 넉넉히 허락해(Discord 1561234948650831885) 전체 19과제 × pi·weavra·weavra-advisory 57회와 리뷰어 효과 평가 11건을 같은 `codex-lb/gpt-5.6-sol`로 이어서 실행 중이다(`full/`, `reviewer/`). 끝나면 새 항목으로 기록한다.
- 커밋 상태: 미커밋. stage/commit/push/stash/checkout/reset 없음.

## 2026-10-18 KST: GPT 실모델 전체 벤치마크와 리뷰어 효과 평가

- 단계/상태: 완료. 앞 항목(파일럿)의 다음 단계. 근거: `~/.omo/evidence/weavra-realmodel-20261018/full/`, `reviewer/`.
- 변경: 없음(앞 항목의 `generate-models.ts` 수정 그대로).
- 실행한 검증(2026-10-18 KST, `codex-lb/gpt-5.6-sol`):
  - `run-benchmark.mjs --arms pi,weavra,weavra-advisory --fixtures all --repeat 1 --confirm-paid`(57회, `benchmark-ff337142-d0cf-457c-8308-4326862e68fa`): 세 방식 모두 완료 19/19, 숨은 검사 19/19, 거짓 완료 0. 중간 시간 pi 10.9초, weavra 26.1초, weavra-advisory 30.3초. 보고 토큰 133,868 / 569,776 / 601,213. 도구 오류 weavra 4(4 회복), advisory 5(4 회복). advisory 검사 17회. REVISE 0, 검증 수리 0.
  - `run-reviewer-eval.mjs --confirm-paid`(11건, `reviewer-eval-20a64bf1-763b-44fb-8dc3-6877340be323`): 결함 잡기 7/7, 오경보 1/4(B08-correct: 기준 3개 MET, blocker 0, warning 1인데 REVISE), 거짓 완료 0/11, 판정 없음 0, 리뷰어 토큰 178,171, 중간 15.4초.
- 남은 한계:
  - 벤치마크에서 모델이 함정에 걸리지 않아 Weavra의 차단 효과는 벤치마크가 아니라 리뷰어 평가(심은 결함)로만 확인됐다.
  - B08-correct 오경보: 모든 기준 MET·blocker 0에서도 REVISE가 Kernel에 받아들여진다. 판정과 근거가 어긋나는 경우를 막는 규칙이 없다.
  - 반복 1회라 분산을 모른다.
- 다음 단계: REVISE 수용 조건(미충족 기준 또는 blocker 이슈 필요)을 Kernel 판정 검증에 추가하는 방안 검토; 비싼 경로의 비용 대비 효과를 보려면 반복 3회 이상.
- 커밋 상태: 미커밋. stage/commit/push/stash/checkout/reset 없음.

## 2026-12-07 KST: 최신 Pi/T3Code 기반 재구성 — 1단계 인벤토리

- 단계/상태: 1단계 완료. 소유자 요청(Discord 1579296009044107377, 승인 1579296254645641249). lane `weavra-rebase-latest`, branch `feat/rebase-latest-upstream`(로컬 전용).
- 변경:
  - `feat/rebase-latest-upstream`을 `devlop`(`d73b3d1cb`)에서 `fix/core-reliability-20261106`(`bb118bc4c`)로 fast-forward했다. `bb118bc4c`는 `devlop` + 194커밋이고 `feat/problem-cycle`(`c9068f961`)을 포함한다. 다른 branch·worktree는 읽기만 했다.
  - `docs/migration/REBASE_LATEST_INVENTORY.md`와 부록 3개(`rebase-latest-pi-weavra-files.txt`, `rebase-latest-t3code-weavra-files.txt`, `rebase-latest-dryrun-conflicts.txt`)를 추가했다.
- 실행한 확인(현재 확인, 2026-12-07):
  - upstream fork point: Pi `f9bcd351d`(v0.85.1-71, fork 121커밋), T3Code `d6f291303`(2026-09-20, fork 6커밋). 목표: Pi `v1.8.0`=`867444aa6`, T3Code `v0.1.14`=`c0eed7328`.
  - Weavra 변경량: runtime/pi 474파일, app/t3code 1,007파일.
  - `git merge-tree --write-tree` 시험 병합: Pi 충돌 116(내용 87, modify/delete 29), T3Code 충돌 719(내용 532, modify/delete 184, add/add 3). T3Code v0.1.14는 Weavra가 연결된 server orchestration 계층을 삭제했다.
  - company-runtime이 쓰는 Pi 공개 심볼은 v1.8.0에서 `pi-ai`의 `Type`만 빠졌다(이름 기준, 시그니처는 이식 때 확인).
- 남은 한계: `hig/06-sidebar-status`의 사이드바 수정 7건은 통합 line에 없어 이식 대상에서 뺐다. 실행 검증은 아직 없다(2단계).
- 다음 단계: 2단계 — 두 upstream baseline 커밋, Weavra 코드 이식, 테스트·빌드·9-27 파일럿 시나리오.
- 커밋 상태: 이 branch에 로컬 커밋. push 없음.

## 2026-12-09 KST: 최신 Pi/T3Code 기반 재구성 — 2단계 이관과 모델 프로필 라우터

- 단계/상태: 2단계(새 기반 + 이관)와 3단계(모델 프로필 라우터) 구현 완료, 로컬 커밋만. 통합 CLOSED 아님.
- 목적: `runtime/pi`를 Pi v1.8.0, `app/t3code`를 T3Code v0.1.14 기준선 위로 옮기고 Weavra 고유 코드(`bb118bc4c`)를 이관한다.
- 커밋: 기준선 `ea8353e2d`, `5b3738708`; Runtime 이관 `6f553bba3`; 라우터 `4014072d5`; Runtime 테스트·게이트 수정 `6e6b0c072`; App 이관 `5b68bd52b`.
- 이번 작업에서 실행한 검증(현재 확인):
  - Runtime: `npm run check`의 각 단계 exit 0(전체 명령은 한 번 npm 내부 SIGABRT로 중단되어 단계별로 재실행), company-runtime 2,647 통과/기존 skip 1, runtime scripts 71/71, 루트 scripts 5/5, ai `./test.sh` 2,092 통과. 남은 실패는 pristine 1.8.0 재현 또는 환경·타이밍 의존으로 분류했다.
  - 라우터: `model-profile-router.test.ts`와 `extension.test.ts` 47/47.
  - App: pre-commit(fmt, lint, knip:check) 통과, typecheck 44/44, lint, fmt:check, build 10/10 exit 0. client-runtime 1,444 통과/1 실패(pristine 동일). 서버 6,085 통과/12 실패/17 skip: 5건은 pristine과 이름이 같고, 7건은 같은 실행 방식에서 pristine도 동일하게 실패했다.
  - 파일럿 1~3절: Runtime 빌드, `weavra setup`(가져오기 모두 거부), `doctor`, `project init`, `project doctor` exit 0. App dev 서버는 격리된 홈으로 기동해 웹 포트가 200과 제목 `Weavra`를 반환했다.
- 문제와 해결:
  - ai 패키지 `npm test`가 e2e를 켜 `ollama pull gpt-oss:20b`(13 GB)를 시작했다. 중단하고 부분 파일 1.2 GB를 삭제했다. 이후 `./test.sh`만 사용했다.
  - v0.1.14 pre-commit 훅(`vp staged`)이 저장소 루트 커밋을 막아 Weavra의 `--cwd` 적응을 복원했다.
  - 훅의 knip:check가 미사용 export 16건으로 실패해 호출되지 않는 업스트림 설치/자체 업데이트/telemetry 코드를 제거했다.
  - `pnpm exec vp run dev`가 의존성 재설치를 유발해 `pnpm-lock.yaml`을 바꿨다. 중단 후 lockfile을 복원하고 frozen `--ignore-scripts` 설치를 다시 실행했다.
- 남은 한계: 실제 Runtime을 붙인 App의 작업 확인·복구·재시작 재생은 모의 응답 테스트만 있다. 브라우저 페어링 이후의 통제 작업, 설치형 데스크톱·모바일 빌드, 실제 모델 수용은 미실행이다. Node는 26.12.1로 실행했다(파일럿 문서는 24.19.0).
- 다음 단계: 승인된 자격증명과 대상 저장소로 파일럿 5절 수행, 문서의 `corepack pnpm exec vp run dev` 재설치 여부 확인.
- 상세: `docs/migration/REBASE_LATEST_PORT.md`.
