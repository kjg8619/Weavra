import { msg } from "gt-react";
import { m } from "~/i18n/messages";
const freeze = <T extends object>(value: T): Readonly<T> => Object.freeze(value);

export const ko = freeze({
  common: freeze({ none: "없음", unknown: "확인 안 됨" }),
  runtime: freeze({
    executionControl: "Runtime 실행 제어",
    executionMode: "실행 모드",
    prepareWorkflow: "워크플로 준비",
    evidenceSummary: "증거 요약",
    loadHistory: "기록 불러오기",
    phaseUnknown: "단계 확인 안 됨",
    lastObserved: (when: string) => `마지막 관찰 ${when}`,
    capabilities: freeze({
      title: m(msg`Runtime 기능 목록`),
      inspectionOnly:
        "조회 전용이에요. Runtime이 각 동작의 권한을 확인하며, 이 목록은 도구 접근·정책 허용·승인·검증 증거를 부여하지 않아요.",
      details: "기능 관찰 상세",
      projectScope: (scope: string) => `프로젝트 범위: ${scope}`,
      notExposed:
        "기능 목록이 제공되지 않아 확인할 수 없어요. 일반 읽기 전용 관찰과는 별도이며, 기능 목록을 보려면 제어 관찰 권한이 필요해요.",
      coverage: "제공 범위",
      ownerRevision: "소유자 / 프로젝트 리비전",
      epochGeneration: "시대 / 세대",
      runtimeObservation: "Runtime 관찰",
      observedAtHost: "관찰 시각(호스트 Unix ms)",
      totalOmitted: "전체 / 생략",
      historical:
        "과거 관찰이에요. 보관된 모든 항목을 새로고침해야 해요. 검증된 새 Runtime 세대가 필요해요.",
      historicalList: "과거 기능 목록",
      observedList: "관찰된 기능 목록",
      file: "파일",
      observedAt: (when: string) => `관찰 시각: ${when} 호스트 Unix ms`,
      emptyResult: (omitted: number) =>
        `이 Runtime 결과에는 항목이 없어요. 생략한 항목: ${omitted}.`,
    }),
    controls: freeze({
      commandStatus: freeze({
        idle: "대기",
        submitting: "제출 중",
        accepted: "수락됨",
        rejected: "거부됨",
        "transport-error": "전송 오류",
      }),
      sectionTitle: m(msg`Weavra · 워크플로 제어`),
      check: "검사",
      expectation: "예상 결과",
      planner: "계획 담당",
      workflow: "워크플로",
      risk: "위험도",
      recipe: "실행 절차",
      configuration: "설정",
      origin: "출처",
      candidate: "후보",
    }),
    labels: freeze({
      values: freeze<Readonly<Record<string, string>>>({
        analysis: "분석 중",
        "awaiting-confirmation": "구현 확인 대기",
        implementing: "구현 중",
        "attention-required": "확인 필요",
        finished: "종료",
        free: "자유 작업",
        released: "해제됨",
        preparing: "준비 중",
        confirming: "확인 중",
        runtime: "Runtime 소유",
        CREATED: "생성됨",
        RUNNING: "실행 중",
        WAITING_APPROVAL: "승인 대기",
        COMPLETED: "완료",
        CANCELLED: "취소됨",
        FAILED: "실패",
        BLOCKED: "차단됨",
        INTERRUPTED: "중단됨",
        ACCEPTED: "허용됨",
        STARTED: "시작됨",
        START_FAILED: "시작 실패",
        INTERRUPTED_BEFORE_START: "시작 전 중단",
        CONFIRMED: "확인됨",
        UNCONFIRMED: "미확인",
        UNKNOWN: "확인 안 됨",
        unknown: "확인 안 됨",
        unavailable: "확인할 수 없음",
        AVAILABLE: "제공됨",
        UNAVAILABLE: "확인할 수 없음",
        CONNECTED: "연결됨",
        CONNECTING: "연결 중",
        DISCONNECTED: "연결 끊김",
        RECONNECTING: "다시 연결 중",
        READY: "준비됨",
        NOT_INSTALLED: "설치되지 않음",
        NOT_SETUP: "초기 설정 필요",
        CONFIG_INVALID: "설정 확인 필요",
        PROTOCOL_MISMATCH: "프로토콜 불일치",
        ERROR: "오류",
        CURRENT: "현재 정보",
        STALE: "오래된 정보",
        NEEDS_REFRESH: "새로고침 필요",
        NOT_EXPOSED: "제공되지 않음",
        QUICK: "빠른 작업",
        STANDARD: "표준 작업",
        COMPLEX: "복합 작업",
        EDIT: "편집",
        READ_ONLY: "읽기 전용",
        COMPLETE: "완료",
        VALID: "유효함",
        VERIFIED: "검증됨",
        UNVERIFIED: "미검증",
        verified: "검증됨",
        unverified: "미검증",
        PASS: "통과",
        FAIL: "실패",
        MET: "충족",
        NOT_MET: "미충족",
        SKIPPED: "건너뜀",
        PENDING: "대기 중",
        IMPLEMENTING: "구현 중",
        IMPLEMENTED: "구현됨",
        VERIFYING: "검증 중",
        STOPPING: "중단 중",
        STOPPED: "중단됨",
        NOT_STARTED: "시작 전",
        Developer: "구현 담당",
        Reviewer: "검토 담당",
        Executor: "실행 담당",
        Lead: "조정 담당",
        Planner: "계획 담당",
        user: "사용자",
        assistant: "도우미",
        USER: "사용자",
        MODEL: "모델",
        HOST_OBSERVATION: "호스트 관찰",
        default: "기본값",
        config: "설정값",
        simple: "간단한 작업",
        standard: "일반 작업",
        review: "검토",
        deep: "심층 작업",
        plan: "계획",
        implement: "구현",
        "self-check": "자체 검사",
        test: "테스트",
        lint: "코드 검사",
        typecheck: "타입 검사",
        build: "빌드",
        browser: "브라우저",
        complete: "완료",
        read: "읽기",
        write: "쓰기",
        edit: "편집",
        modify: "수정",
        create: "생성",
        delete: "삭제",
        inline: "현재 기록",
        archive: "보관 기록",
        enabled: "사용",
        disabled: "사용 안 함",
        required: "필수",
        optional: "선택",
        idle: "대기",
        busy: "처리 중",
        Generic: "일반",
        HANDED_OFF: "검증 대기",
        ELIGIBLE: "시작 가능",
        SELF_CHECK: "자체 검사 중",
        REVIEW: "검토 중",
        TEST: "테스트 중",
        NOT_REQUESTED: "요청 안 됨",
        TASK_SEQUENCE: "작업 순서 진행",
        INTEGRATION_CHECK: "통합 검사",
        FINAL_REVIEW: "최종 검토",
        FINAL_TEST: "최종 테스트",
        COMPLETING: "완료 처리 중",
        TERMINAL: "종료",
        available: "제공됨",
        confirmed: "확인됨",
        unconfirmed: "미확인",
        pending: "대기 중",
        running: "진행 중",
        passed: "통과",
        failed: "실패",
        blocked: "차단됨",
        cancelled: "취소됨",
        skipped: "건너뜀",
        waiting_approval: "승인 대기",
        revised: "재수정",
        preflight: "사전 점검",
        agent: "에이전트",
        verification: "검증",
        completion: "완료",
        approval: "승인",
        mutation: "변경 적용",
        sequence: "다음",
        pass: "통과 후",
        revise: "재수정 요청",
        next_attempt: "다음 시도",
        contains: "포함",
        approved: "승인 후",
        task: "작업",
        "integration:check": "통합 검사",
        "integration:review": "통합 검토",
        "integration:test": "통합 테스트",
      }),
      yes: "예",
      no: "아니요",
    }),
    task: freeze({
      card: freeze({
        fieldLimitHint: m(msg`이 항목의 필수 값과 입력 한도를 확인해 주세요.`),
        goalTagReadOnly: "[읽기 전용] ",
        goalTagEdit: "[수정] ",
        goalModeReadOnly: "읽기 전용 조사",
        goalModeEdit: "수정 작업",
        reconnect: "통제 작업을 사용하려면 환경에 다시 연결해 주세요.",
        unsupported: "이 환경은 통제 작업을 지원하지 않아요.",
        permissionRequired: (permission: string) => `이 세션에는 ${permission} 권한이 필요해요.`,
        loading: "이 대화의 통제 작업을 불러오고 있어요...",
        aria: "통제 작업",
        badge: "통제 작업",
        title: m(msg`분석하고 검토한 뒤 구현을 맡겨요`),
        intro: (workflow: string) =>
          `읽기 전용 조사는 참고 자료예요. 확인한 ${workflow} 계획은 Runtime만 구현하며, 모델의 설명만으로 완료가 인정되지는 않아요. 새 폴더는 첫 시작에서 로컬 Git과 기준 커밋을 준비해요.`,
        baselineCommitted: (commit: string) =>
          `기준 커밋 ${commit}을 만들었어요. 아래 구현 준비를 다시 눌러 주세요.`,
        reloadTask: "연결된 작업 다시 불러오기",
        checkoutNote:
          "이 대화에서 선택한 체크아웃으로 작업해요. 분석 요청을 보내거나 구현을 명시적으로 확인하기 전에는 모델을 호출하지 않아요.",
        creating: "작업을 만들고 있어요...",
        start: "통제 작업 시작",
        freeChosen: "자유 작업을 선택했어요. 기록된 통제 작업 결과는 바뀌지 않아요.",
        followupNote:
          "후속 메시지는 공급자나 새 실행을 시작하지 않고 저장해요. 새 통제 작업에는 검토와 확인이 필요해요.",
        returnToFree: "자유 작업으로 돌아가기",
        dirtyCount: (count: number) => `커밋하지 않은 변경 파일 ${count}개`,
        dirtyTruncated:
          "파일이 더 있어 일부만 보여요. 전체 목록을 확인할 수 없어서 기준 커밋에 포함할 수 없어요.",
        dirtyFixBefore: "터미널에서 ",
        dirtyFixAfter: "로 정리한 뒤 다시 준비해 주세요.",
        includeInBaseline: "이 변경을 기준 커밋에 포함",
        copyFileList: "파일 목록 복사",
        fileListCopied: "파일 목록을 복사했어요.",
        fileListCopyFailed: "복사하지 못했어요. 목록을 직접 선택해 복사해 주세요.",
        baselineConfirmTitle: m(msg`이 파일들을 프로젝트 저장소에 커밋할까요?`),
        baselineConfirmDescription: m(
          msg`이 대화의 프로젝트 저장소에 "Weavra: 작업 시작 전 기준 커밋"으로 아래 파일만 커밋해요. 원격 저장소로 푸시하지 않아요. 커밋한 뒤 구현 준비를 다시 눌러 주세요.`,
        ),
        commit: "커밋하기",
        draftIntro:
          "준비 전에는 로컬 초안이에요. 검토한 관찰 내용만 참고 자료에 포함하며, 숨겨진 추론·인증 정보·도구 기록은 포함하지 않아요. 전체 한도는 8 KiB예요.",
        contextSizeAria: "참고 자료 크기",
        contextSize: (bytes: string, max: number) => `${bytes} / ${max} 바이트의 참고 자료`,
        contextSizeUnknown: " - 크기를 확인하려면 소스 참조 JSON을 수정해 주세요.",
        unavailable: "확인할 수 없음",
        goalLabel: m(msg`구현 목표`),
        goalHelp: "필수 항목이에요. 최대 2,048자까지 입력해 주세요.",
        symptomLabel: m(msg`관찰한 증상`),
        symptomHelp: "필수 항목이에요. 최대 1,000자까지 입력해 주세요.",
        hypothesisLabel: m(msg`추정 원인(확인된 사실이 아닌 가설)`),
        hypothesisHelp: "선택 항목이에요. 최대 1,000자까지 입력할 수 있어요.",
        uncertaintiesLabel: m(msg`불확실한 점`),
        uncertaintiesHelp: "한 줄에 하나씩, 항목당 최대 250자로 8개까지 입력해 주세요.",
        constraintsLabel: m(msg`제약 조건`),
        constraintsHelp:
          "한 줄에 하나씩, 항목당 최대 250자로 8개까지 입력해 주세요. 이 내용으로 권한이 부여되지는 않아요.",
        criteriaLabel: m(msg`수용 기준`),
        criteriaHelp:
          "한 줄에 하나씩 1~16개 기준을 입력해 주세요. 기준당 최대 500자이며, 아직 검증된 결과가 아니에요.",
        selectedFindings: (count: number) => `선택한 관찰 내용 (${count}/8)`,
        findingLabel: (index: number, provenance: string, source: string) =>
          `관찰 내용 ${index} | ${provenance} | ${source}`,
        removeFinding: (index: number) => `관찰 내용 제거 ${index}`,
        chooseMessage: m(msg`화면에 표시된 메시지를 출처로 선택해 주세요`),
        messagePlaceholder: m(msg`메시지 선택...`),
        readSelectedMessage: m(msg`선택한 메시지 읽기`),
        excerptLabel: m(msg`화면에 표시된 원문 발췌(최대 500자)`),
        excerptHelp:
          "포함할 관찰 내용만 복사해 주세요. 답변을 그대로 발췌하면 모델 출처를 유지하고, 선택한 내용을 편집하면 사용자로 표시해요. 메시지를 자동으로 선택하지 않아요.",
        excerptMismatch:
          "발췌문은 선택한 메시지의 원문과 일치해야 해요. 먼저 추가한 뒤 필요하면 관찰 내용을 편집해 주세요.",
        excerptInvalid: "화면에 표시된 원문에서 1~500자를 선택해 주세요.",
        includeFinding: "선택한 관찰 내용 포함",
        advanced: "고급: 출처와 증상 검사",
        sourcesLabel: m(msg`소스 참조(선택 사항, JSON 배열)`),
        sourcesHelp:
          "최초 소스 해시가 없으면 []로 두세요. 상대 경로와 원래 다이제스트(sha256: 및 16진수 64자)를 최대 8개 입력할 수 있고 lines의 start/end는 선택 사항이에요. 오래된 관찰을 숨기려고 해시를 만들거나 갱신하지 마세요. 호스트가 현재 소스와 비교해요.",
        symptomCriterionLabel: m(msg`원래 증상에 대한 수용 기준`),
        notLinked: "연결하지 않음",
        symptomCheckLabel: m(msg`증상을 확인할 필수 등록 검사`),
        bindingUnavailable:
          "새 스냅샷을 준비한 뒤 수용 기준과 필수 등록 검사를 선택해 주세요. 모델·허용 경로·검사는 Runtime이 제공하며, 이 화면에서 검사 등록을 만들 수는 없어요.",
        bindingMissing:
          "원래 문제에 검증 검사가 연결되지 않았어요. 작업 완료만으로 보고한 증상이 해결됐다고 볼 수는 없어요.",
        bindingHelp:
          "두 항목을 함께 선택하거나 모두 비워 두세요. 선택을 바꾸면 새 스냅샷 준비와 재검토가 필요해요. 수용 기준을 편집하거나 순서를 바꾸면 연결이 해제돼요. 등록 다이제스트는 Runtime이 제공해요.",
        goalModeQuestion: "이 목표를 어떻게 다룰까요?",
        goalModeHelp:
          "고른 방식은 목표 앞에 [읽기 전용] 또는 [수정] 태그로 보이게 남고 저장 초안에도 포함돼요. 태그 없이 방식을 추측하지 않아요.",
        reprepare: "다시 준비",
        preparedSnapshot: (workflow: string, mode: string, risk: string) =>
          `준비된 스냅샷 | ${workflow} | ${mode} | ${risk}`,
        targetCheckout: "대상 체크아웃 / HEAD",
        modelRoutes: "Runtime 모델(확정된 경로)",
        modelRoutesUnknown: "확인할 수 없어요. 대화 모델에서 추정하지 않아요",
        allowedPaths: "허용 경로",
        hostChecks: "호스트에 등록된 검사",
        required: "필수",
        optional: "선택",
        criteria: "수용 기준",
        criterionChecks: (checks: string, reviewRequired: boolean) =>
          `검사: ${checks} | 독립 검토 ${reviewRequired ? "필수" : "필수 아님"}`,
        symptomBinding: "증상 검증 연결",
        noSymptomBinding: "연결 없음 - 원래 문제는 미검증 상태예요",
        snapshotIdentity: "스냅샷 식별 정보와 설정",
        executionContext: "실행 허용 / 참고 자료",
        digests: "미리보기 / 설정 / 참고 자료 다이제스트",
        workspaceDigest: "작업 공간 다이제스트",
        projectRevisionExpiry: "프로젝트 리비전 / 만료",
        currentObservation: "현재 관찰 결과",
        staleObservation: "과거 스냅샷 - 작업 전에 동기화해 주세요",
        diagnostics: "작업 및 체크아웃 진단",
        checkoutLabel: "체크아웃: ",
        taskLabel: "작업: ",
        taskValue: (id: string, revision: number, ownership: string) =>
          `${id} | 리비전 ${revision} | 소유권 ${ownership}`,
        executionLabel: m(msg`실행 허용: `),
        runLabel: "실행: ",
        runValue: (runId: string, revision: number) => `${runId} | 리비전 ${revision}`,
        notVerdict:
          "작업 단계는 완료 판정이 아니에요. 이 카드만으로 원래 문제가 검증되지는 않아요.",
        confirmRequested:
          "확인을 요청했어요. 같은 요청을 다시 보내지 말고 작업 상태를 새로고침해 주세요. 새 시도에는 새 스냅샷이 필요해요.",
        invalidSources: "올바른 소스 참조 JSON 배열을 입력해 주세요.",
        draftInvalid:
          "초안을 확인해 주세요. 항목별 한도·소스 참조 JSON·수용 기준과 검사 연결을 확인해 주세요. 전체 참고 자료는 8 KiB 이내여야 해요. 내용을 자르거나 전송하지 않았어요.",
        analysisMode: "조사: Codex 읽기 전용 | 네트워크 차단 | 권한 확대 없음",
        analysisAvailable:
          "메시지 입력창으로 조사하거나, 모델 호출 없이 직접 검토한 초안을 준비할 수 있어요.",
        analysisUnavailable:
          "선택한 기능·공급자로는 읽기 전용 조사를 사용할 수 없어요. 공급자를 바꾸지 않으며, 직접 검토한 초안은 준비할 수 있어요.",
        analysisRefusals:
          "프로필·활성 MCP·지원하지 않는 옵션·검증되지 않은 저장 세션 재개는 거부해요. 제한 없는 실행으로 전환하지 않아요.",
        followupOnly:
          "메시지는 후속 기록으로만 저장돼요. Runtime에 지시하거나 공급자·다음 실행을 시작하지 않아요.",
        savedHistory:
          "빈 항목은 이 대화에 저장된 이전 목표와 수용 기준을 재사용해요. 출처나 실행 승인은 자동으로 옮기지 않아요.",
        chatCandidate:
          "채팅에서 작성한 AI 초안이에요. 저장된 내용과 직접 수정한 값은 보존하며, 이 초안은 실행 승인이 아니에요.",
        applyChatDraft: "채팅 제안으로 채우기",
        reviewHandoff: "구현에 넘길 참고 자료 검토",
        reviewHandoffEdited: "- 변경됐어요. 다시 준비해 주세요",
        recoveryNote:
          "복구는 이 작업의 Runtime 소유 프로세스가 종료됐는지 확인해요. 구현을 다시 시작하거나 변경을 되돌리지 않아요. 일부 변경과 실패한 검사는 보존하며, 정리가 확인되지 않으면 체크아웃 보호를 유지해요.",
        recoveryUnsupported: "이 환경은 작업 복구 지원을 제공하지 않아요.",
        interruptionRecorded: "중단을 기록했어요. ",
        cleanupUnconfirmed: "정리가 확인되지 않아 체크아웃 보호를 유지해요.",
        consent:
          "대상 체크아웃·모델·허용 경로·등록 검사·수용 기준을 검토했어요. 이 확인은 파괴적 작업의 승인이 아니에요.",
        confirmImplementation: "Runtime 구현 확인",
        prepareSnapshot: "새 스냅샷 준비",
        preparing: "준비하고 있어요...",
        prepareHandoff: "검토한 내용으로 구현 준비",
        refreshTask: "작업 상태 새로고침",
        recoverTask: "중단된 작업 복구 확인",
        stopTask: "통제 작업 중단",
        waiting: "서버 응답을 기다리고 있어요...",
      }),
      result: freeze({
        categories: freeze({
          criteria: "수용 기준",
          checks: "등록된 검사",
          changedFiles: "실제 변경 경로",
          trustSources: "검증기의 신뢰 소스",
        }),
        verificationReasons: freeze({
          RUN_NOT_COMPLETED: "Runtime의 실행 완료 기록이 아직 없어요.",
          NO_SYMPTOM_BINDING: "이 실행에는 확정된 증상 검사가 없어요.",
          STALE_OR_MISSING_EVIDENCE: "원래 문제를 평가하려면 현재 증거 스냅샷을 불러와 주세요.",
          BINDING_CHANGED: "증거가 확정된 증상 검증 연결과 일치하지 않아요.",
          EVIDENCE_INCOMPLETE:
            "최종 시도를 평가하려면 수용 기준과 검사 페이지를 모두 불러와 주세요.",
          CRITERION_UNVERIFIED: "연결된 수용 기준이 검증되지 않았어요.",
          FINAL_CHECK_UNVERIFIED: "최종 필수 증상 검사가 없거나 실패했거나 오래됐어요.",
          REGISTRATION_UNVERIFIED: "검사 등록이 바뀌었거나 신뢰 여부가 검증되지 않았어요.",
          REVIEW_UNVERIFIED: "현재 증거와 일치하는 새 독립 검토가 없어요.",
        }),
        nextActions: freeze({
          synchronize:
            "기록된 결과에 따라 작업하기 전에 다시 연결하고 이 대화를 새로고침해 주세요.",
          reconcile:
            "Runtime의 현재 결과를 새로 조회해 이 실행을 확인해 주세요. 확인 요청을 다시 보내지 마세요.",
          "inspect-approval": "별도 결정을 내리기 전에 아래 대기 중인 승인 요청을 확인해 주세요.",
          "recover-interruption":
            "활성 작업 카드의 ‘중단된 작업 복구 확인’으로 복구 상태를 살펴보세요. 작업을 다시 시작하거나 체크아웃 해제를 보장하지 않아요.",
          "inspect-cleanup":
            "Runtime의 현재 결과를 새로 조회하고 정리 상태를 확인해 주세요. 정리가 확인될 때까지 체크아웃 보호를 유지해요.",
          "inspect-history":
            "이 시도에 기록된 증거를 확인해 주세요. 실행 제어는 위의 활성 작업에만 적용돼요.",
          none: "아래 기록된 증거를 확인해 주세요. 실행 결과만으로 원래 문제가 검증되지는 않아요.",
        }),
        failureGuidance: freeze({
          RUN_FAILED: freeze({
            status: "실행 실패",
            action: "Runtime 실행 실패 진단을 확인하고 새 스냅샷을 준비해 주세요.",
          }),
          CHECK_FAILED: freeze({
            status: "등록 검사 실패",
            action: "아래 검사 증거에서 실패한 검사를 확인해 주세요.",
          }),
          RUN_BLOCKED: freeze({
            status: "실행 차단",
            action: "Runtime 증거에서 차단 사유와 필요한 조치를 확인해 주세요.",
          }),
          RUN_CANCELLED: freeze({
            status: "실행 취소",
            action: "보존된 변경사항과 증거를 확인한 뒤 새 시도를 준비해 주세요.",
          }),
          RUN_INTERRUPTED: freeze({
            status: "실행 중단",
            action: "중단된 실행과 체크아웃 정리 상태를 확인해 주세요.",
          }),
        }),
        runDiffRefusals: freeze<Readonly<Record<string, string>>>({
          DIFF_STALE:
            "작업 폴더가 이 실행의 결과 이후 바뀌어서 실행의 변경을 다시 보여 줄 수 없어요.",
          DIFF_UNVERIFIED: "실행의 기준 상태를 기록과 맞춰 확인하지 못해 변경을 보여 주지 않아요.",
          DIFF_TOO_LARGE: "실행의 변경 전체가 표시 한도(256 KiB)를 넘어요.",
        }),
        draft: freeze({
          unavailable: (reason: string) => `_확인할 수 없음: ${reason}_`,
          partial: "_일부 기록만 불러왔어요._",
          goalHeading: "## 목표",
          noGoal: "확정된 목표 없음",
          criteriaHeading: "## 수용 기준",
          noRecordItem: "- 기록 없음",
          checksHeading: "## 검사 결과",
          checksTableHeader: "| 검사 | 종료 코드 | 결과 |",
          optionalSuffix: " (선택)",
          reviewHeading: "## 독립 검토",
          review: (result: string, independent: string, revision: number, criteria: number) =>
            `${result} · 독립 검토 ${independent} · 코드 리비전 ${revision} · 수용 기준 ${criteria}개`,
          noReview: "검토 기록 없음",
          filesHeading: "## 변경 파일",
          footer: (runId: string, revision: number) =>
            `Weavra 실행 \`${runId}\` · 상태 리비전 ${revision}`,
          footerEvidence: (codeRevision: number, diffDigest: string) =>
            ` · 코드 리비전 ${codeRevision} · 변경 다이제스트 \`${diffDigest}\``,
        }),
        failureTitles: freeze({
          policy: "실행 정책 거부",
          check: "검사 실패",
          revise: "검토 수정 요청",
          "review-block": "검토 차단",
          blocked: "실행 차단",
          failed: "실행 실패",
          interrupted: "실행 중단",
          cancelled: "실행 취소",
        }),
        unavailable: "확인할 수 없음",
        unmet: "미충족",
        checkFailureReason: (id: string, exitCode: string) => `${id} 종료 코드 ${exitCode}`,
        checkFailureDetail: (
          kind: string,
          required: boolean,
          step: string,
          attempt: string,
          revision: number,
          hasOutput: boolean,
        ) =>
          `${kind} · ${required ? "필수" : "선택"} · ${step} 단계 시도 ${attempt} · 코드 리비전 ${revision}. ${hasOutput ? "아래는 검사 출력의 마지막 부분이에요(최대 20줄·2KiB, 비밀값 가림)." : "검사 출력 본문은 증거 레코드에 포함되지 않아요."}`,
        policyReason: (
          id: string,
          required: boolean,
          step: string,
          attempt: string,
          trust: string,
          sandbox: string,
        ) =>
          `검사 ${id}가 실행 정책에 막혔어요: ${required ? "필수" : "선택"} 검사가 ${step} 단계 시도 ${attempt}에서 실행되지 않아 종료 코드 없이 ‘확인할 수 없음’으로 기록됐어요. 신뢰 상태 ${trust} · 샌드박스 ${sandbox}.`,
        policyDetail:
          "등록된 검사 명령이 실행 정책 안에서 실행 가능해야 실행이 진행돼요. 거부 사유 문구는 증거 레코드에 포함되지 않아요.",
        independentReviewer: "독립 검토",
        unprovenReviewer: "독립성이 확인되지 않은 검토",
        reviseOutcome: "수정을 요청했어요(REVISE)",
        blockOutcome: "구현을 차단했어요(BLOCK)",
        breakdownUnmet: (count: number) => `미충족·미검증 기준 ${count}개는 아래와 같아요.`,
        breakdownAllMet: "모든 기준이 충족으로 기록됐어요.",
        breakdownLoad: "기준별 결과는 ‘수용 기준’ 증거를 불러오면 표시돼요.",
        reviewReason: (
          reviewer: string,
          outcome: string,
          revision: number,
          criteria: number,
          breakdown: string,
        ) =>
          `${reviewer}가 ${outcome}. 코드 리비전 ${revision}의 수용 기준 ${criteria}개를 검토했고, ${breakdown}`,
        reviseSummary: (summary: string) => `검토 수정 이유: ${summary}`,
        reviewOpinionMissing:
          "검토 의견 원문은 증거 레코드에 포함되지 않아요. 기준별 상태가 검토 요약이에요.",
        causeLoaded:
          "불러온 증거에 실패한 검사·검토 기록이 없어요. 사전 점검·공급자·승인 같은 다른 원인일 수 있어요.",
        causeNotLoaded: "원인은 검사·검토 증거에 기록돼 있어요. ‘증거 보기’로 불러와 주세요.",
        blockedReason: (code: string, cause: string) =>
          `Runtime이 실행을 차단했어요 (${code}). ${cause}`,
        failedReason: (code: string, cause: string) =>
          `Runtime 실행이 실패했어요 (${code}). ${cause}`,
        interruptedReason: (code: string, cleanup: string) =>
          `실행이 중단됐어요 (${code}). 정리 상태: ${cleanup}. 자동으로 다시 시작하지 않았어요.`,
        cancelledReason: (code: string) =>
          `실행을 취소했어요 (${code}). 보존된 변경사항은 증거에서 확인할 수 있어요.`,
        revisionNote: (runId: string, verdict: string) =>
          `이전 실행 ${runId} 검토 결과 ${verdict}: 미충족 수용 기준을 먼저 해결해요.`,
        historyLabel: m(msg`기록된 작업 결과`),
        resultMissingOption: "요청한 결과를 확인할 수 없어요",
        historyNote: "결과 조회는 활성 작업의 대상을 바꾸거나 실행을 시작하지 않아요.",
        historicalNote: " 과거 시도의 기록이에요. 활성 작업 제어는 위 카드에서 할 수 있어요.",
        taskIdentity: "작업 식별 정보",
        taskNotFound: "이 대화에서 요청한 작업을 찾을 수 없어요. 다른 결과로 대체하지 않았어요.",
        approvalUnverified:
          "승인 요청을 확인할 수 없어요. 작업 상태를 새로고침한 뒤 다시 확인해 주세요.",
        controlsAria: "연결된 Runtime 제어",
        controlsNote:
          "이 제어는 현재 작업과 실행 리비전에만 적용돼요. 취소해도 일부 변경은 보존하며, 정리가 확인되기 전에는 소유권을 해제하지 않아요.",
        cancelRun: "Runtime 실행 취소",
        loadingApproval: "승인 요청을 불러오고 있어요...",
        inspectApproval: "대기 중인 승인 확인",
        noApproval: "대기 중인 승인 요청이 없어요.",
        approvalTitle: m(msg`파일 하나 삭제 승인(R3)`),
        approvalTarget: "대상",
        approvalRun: "실행",
        approvalId: "승인",
        approvalOperation: "작업 / 역할",
        approvalStep: "단계",
        approvalRevision: "실행 / 프로젝트 리비전",
        approvalBytes: "바이트",
        approvalFingerprint: "파일 지문",
        approvalExpires: "만료",
        approvalScope:
          "구현 확인은 이 삭제의 승인이 아니에요. 세션 전체 권한이나 자동 되돌리기를 부여하지 않아요.",
        approvalStale:
          "이 승인은 오래됐거나 만료됐거나 이미 요청했어요. 작업을 새로고침하고 현재 요청을 확인해 주세요. 자동 재시도는 없어요.",
        rejectDelete: "삭제 거부",
        approveDeleteOnce: "이번 삭제만 승인",
        noTokens: "토큰 보고 없음",
        reportedTokens: (count: string) => `보고된 토큰 ${count}`,
        usage: (tokens: string, toolCalls: string, workers: string) =>
          `${tokens} · 도구 호출 ${toolCalls} · 워커 ${workers}`,
        resultAria: "통제 작업 결과",
        resultTitle: m(msg`작업 결과`),
        goal: "목표:",
        plan: "계획:",
        planSummary: (criteria: number, checks: number) =>
          `${criteria}개 수용 기준, ${checks}개 필수 검사`,
        noPlan: "확정된 계획 없음",
        result: "결과:",
        runtimeCompleted: " (Runtime 완료 판정)",
        nextStep: "다음 단계:",
        modelUnavailable:
          "프로젝트 설정에서 Runtime 모델 프로필과 인증을 확인해 주세요. Claude Code 경로라면 명시적 사용 허용과 별도 CLI 로그인이 필요해요. 자동으로 다시 실행하지 않아요.",
        preflightFailed:
          "프로젝트 설정의 Runtime 사전 검사 진단을 확인하고 준비 상태를 다시 검사해 주세요. 자동으로 다시 실행하지 않아요.",
        freshResult: "현재 확인한 결과예요.",
        staleResult: "과거 결과예요. 작업 전에 다시 연결하고 동기화해 주세요.",
        notCompletionEvidence: "작업 단계나 모델의 설명은 완료 증거가 아니에요.",
        diagnostics: "Runtime 및 체크아웃 진단",
        ownershipCleanup: (ownership: string, cleanup: string) =>
          `체크아웃 소유권: ${ownership}. 정리 상태: ${cleanup}.`,
        officialFresh: "마지막으로 확인한 Runtime의 공식 결과예요.",
        officialStale: "과거 결과예요. 다시 연결하고 동기화해 주세요.",
        reviewedContext: "검토한 참고 자료(검증 증거 아님)",
        symptom: "관찰한 증상:",
        hypothesis: "추정 원인(가설):",
        noRecord: "기록 없음",
        uncertainties: "불확실한 점:",
        constraints: "제약 조건:",
        contextUnavailable: "검토한 참고 자료를 확인할 수 없어요.",
        noAdmission: "Runtime의 실행 허용 기록이 없어요. 구현 결과가 있다고 판단하지 않아요.",
        admissionUnknown:
          "실행 허용 여부를 확인할 수 없어요. 실행 식별자를 보존하고 현재 상태를 조회해 주세요. 확인 요청을 다시 보내지 마세요.",
        startFailed: (reason: string) => `시작 실패: ${reason}. 실행은 만들지 않았어요.`,
        interruptedBeforeStart:
          "실행 시작 전에 소유 프로세스가 종료됐어요. 자동으로 재시작하지 않았어요.",
        admittedPending: "실행을 허용했지만 아직 실행 기록이 확인되지 않았어요.",
        refreshResult: "Runtime 결과 새로고침",
        evidenceUnavailable: (code: string) =>
          `${code}: 증거를 확인할 수 없어요. 작업을 새로고침하고 스냅샷을 다시 불러와 주세요.`,
        pageMismatch: (code: string) =>
          `${code}: 증거 페이지를 합치지 않았어요. 작업을 새로고침하고 다시 불러와 주세요.`,
        draftCopied: "PR 설명 초안을 복사했어요",
        draftCopyFailed: "PR 설명 초안을 복사하지 못했어요",
        reprepared:
          "새 통제 작업을 만들고 수정 요청을 초안의 제약 조건에 반영했어요. 활성 작업 카드에서 초안을 검토한 뒤 준비해 주세요. 아직 준비하거나 실행하지 않았어요.",
        reprepareFailed:
          "새 작업을 만들지 못했어요. 작업 상태를 새로고침하고 활성 작업 카드의 안내를 확인해 주세요.",
        failureAria: "실패 이유와 다음 행동",
        outputRefs: (refs: string) => `출력 참조: ${refs}`,
        settingsOpened:
          "프로젝트 설정 패널을 열었어요. 등록 검사를 실행 가능한 명령으로 고쳐 저장한 뒤 새 통제 작업을 시작해 주세요.",
        settingsMissing:
          "이 화면에 프로젝트 설정 패널이 없어요. 작업이 해제된 뒤 활성 작업 카드의 ‘프로젝트 설정’에서 검사를 고쳐 주세요.",
        fixChecks: "설정에서 검사 고치기",
        repreparing: "새 작업을 만들고 있어요...",
        reprepare: "수정 요청 반영해 다시 준비",
        showEvidence: "증거 보기",
        reprepareUnavailable: "다시 준비는 활성 작업에서 연결·권한·작업 해제가 확인된 뒤 가능해요.",
        completedAria: "완료된 실행의 변경과 PR 설명",
        showDiff: "변경 보기",
        copyDraft: "PR 설명 초안 복사",
        draftNote:
          "초안은 이 실행의 수용 기준·검사·변경 경로 증거로만 만들어요. PR을 자동으로 올리지 않아요.",
        runDiffAria: "이 실행의 변경",
        runDiffScope:
          "이 실행의 시작 상태와 결과 사이 변경만 보여 줘요. 다른 대화의 변경이나 이후 변경은 포함하지 않아요.",
        runDiffUnknown: "실행의 변경을 확인할 수 없어요.",
        runDiffEmpty: "이 실행에 기록된 변경 파일이 없어요.",
        runDiffLoading: "실행의 변경을 불러오고 있어요...",
        runIdentity: "실행 및 리비전 식별 정보",
        runIdentityValue: (runId: string, revision: string) =>
          `실행 ${runId} | 상태 리비전 ${revision}`,
        verified: "이 실행에서 원래 문제 검증 완료",
        unverified: "원래 문제 미검증",
        snapshotCurrent: "증거 스냅샷",
        snapshotStale: "과거 증거예요. 평가 전에 다시 불러와 주세요",
        codeRevision: (revision: number) => `코드 리비전 ${revision}`,
        diffDigest: (digest: string) => `변경 다이제스트 ${digest}`,
        changedLines: (lines: string) => `변경된 줄: ${lines}`,
        cleanup: "정리 상태:",
        independentReview: "독립 검토:",
        reviewDetail: (
          result: string,
          independent: string,
          revision: number,
          criteria: number,
          stale: boolean,
        ) =>
          `${result}; 독립 검토=${independent}; 코드 리비전 ${revision}; ${criteria}개 수용 기준${stale ? "; 오래된 결과" : ""}`,
        evidenceScope:
          "이 증거는 기록된 실행 리비전에 대한 것이며 이후 파일 변경을 반영하지 않아요.",
        partialPreserved:
          "완료되지 않은 실행의 변경사항을 보존하고 있어요. 성공한 구현이나 자동 되돌리기로 볼 수는 없어요.",
        category: "증거 분류",
        availability: (availability: string, loaded: number, total: string) =>
          `제공 상태: ${availability} | 불러온 항목 ${loaded} / ${total}`,
        requiredRecords: (count: string) => ` | 필수 기록: ${count}`,
        reference: "증거 참조:",
        referenceMatched: "불러온 기록 중 일치하는 항목으로 이동했어요.",
        referenceMissing:
          "불러온 검사 기록에 없어요. 남은 페이지를 불러오거나 검토 요약을 확인해 주세요.",
        categoryUnavailable: (reason: string, index: number) =>
          `확인 불가: ${reason}, 기록 ${index}. 항목이 없는 성공한 분류라는 뜻은 아니에요.`,
        recordAria: (category: string, index: number) => `${category} 기록 ${index}`,
        emptyCategory: "현재 스냅샷의 이 분류에는 기록이 없어요.",
        assess: "원래 문제 검증 상태 확인",
        loadingEvidence: "증거를 불러오고 있어요...",
        nextPage: "다음 증거 페이지 불러오기",
        loadEvidence: "Runtime 증거 불러오기",
        reloadSnapshot: "증거 스냅샷 다시 불러오기",
        remaining: "남은 기록이 있어요. 일부 증거만으로 해결됐다고 판단할 수는 없어요.",
        noRefs: "기록된 증거 참조가 없어요.",
        checkMeta: (kind: string, required: boolean, step: string, attempt: string) =>
          `${kind} | ${required ? "필수" : "선택"} | ${step} | 시도 ${attempt}`,
        checkRevision: (revision: number, matches: boolean, exitCode: string) =>
          `코드 리비전 ${revision} | ${matches ? "스냅샷과 일치" : "스냅샷 기준 과거 기록"} | 종료 코드 ${exitCode}`,
        trust: (trust: string, sandbox: string) => `신뢰 상태: ${trust} | 샌드박스: ${sandbox}`,
        registration: (digest: string) => `등록 정보 ${digest}`,
        noRefsInline: "기록된 증거 참조 없음",
        trustSource: (checkId: string, index: number) => `${checkId} | 검사 기록 ${index}`,
      }),
      logic: freeze({
        selectionTooLong: "화면에 표시된 메시지에서 최대 500자를 선택해 주세요.",
        reconnect: "작업 전에 다시 연결하고 이 작업을 동기화해 주세요.",
        noOperatePermission: (permission: string) => `이 세션에는 ${permission} 권한이 없어요.`,
        draftEdited: "초안이 바뀌었어요. 확인하기 전에 새 스냅샷을 준비해 주세요.",
        cannotConfirm: "이 시도를 확인할 수 없어요. 현재 상태를 다시 조회해 주세요.",
        previewMissing: "저장된 미리보기를 사용할 수 없어요. 새 시도를 준비해 주세요.",
        previewExpired: "미리보기가 만료됐어요. 새 시도를 준비해 주세요.",
        modelRoutesMissing:
          "확정된 Runtime 모델 경로를 확인할 수 없어요. 호환되는 Runtime에서 다시 준비해 주세요.",
        noRequiredChecks: "필수로 등록된 검사가 없어요.",
        reviewFirst: "이 스냅샷을 검토한 뒤 아래에서 확인해 주세요.",
        runStatus: (status: string) => `실행 ${status}`,
        admissionRejected: (status: string, reason: string) => `${status}: ${reason} (실행 없음)`,
        admissionPending: (status: string) => `${status} (실행 미확인)`,
        receiptUnknown: "실행 응답 미확인 - 소유권을 해제하지 않았어요",
        finished: "작업 종료 - Runtime 완료 판정은 없어요",
      }),
      errors: freeze({
        guidance: freeze<Readonly<Record<string, string>>>({
          PROJECT_NOT_CONFIGURED:
            "이 프로젝트에는 .ai/config.yaml이 필요해요. 아래 ‘프로젝트 설정’에서 초안을 검토하고 저장해 주세요. docs/operations/LOCAL_TEAM_PILOT.md의 weavra project init --config <reviewed-config.yaml>도 사용할 수 있어요. 프로젝트 설정 > Weavra > 워크플로 제어에서 Runtime 상태를 확인할 수 있어요. 작업을 만들거나 실행을 허용하지 않았어요.",
          PROJECT_PREPARATION_BUSY:
            "같은 폴더의 다른 작업이 진행 중이라 자동 준비를 시작하지 않았어요. 진행 중인 쓰기·터미널·공급자 작업을 마친 뒤 다시 시작해 주세요.",
          PROJECT_PREPARATION_FAILED:
            "로컬 작업 환경의 자동 준비를 완료하지 못했어요. 기존 파일과 Git 상태를 확인해 주세요. 기존 저장소를 재초기화하거나 실행 확인을 자동으로 다시 보내지 않아요.",
          TARGET_CHANGED:
            "선택한 작업 공간을 실행할 수 없어요. 프로젝트·대화 선택과 기존 Git의 HEAD·미커밋 변경을 확인하고 새로고침해 주세요. 새 폴더의 Git은 첫 시작에서 자동 준비하지만 기존 저장소나 변경사항은 자동으로 정리하지 않아요.",
          WORKSPACE_EVIDENCE_CAPACITY:
            "프로젝트가 현재 증거 수집 한도를 넘었어요. 프로젝트 설정에서 지원되는 증거 프로필과 수정할 경로를 검토해 주세요. 파일을 삭제하거나 한도를 자동으로 풀지 않아요.",
          WORKSPACE_EVIDENCE_UNSUPPORTED:
            "증거를 수집할 수 없는 경로나 파일 형식이 있어요. 프로젝트 설정과 경로 안전성을 확인해 주세요. 파일은 변경하지 않았어요.",
          WORKSPACE_EVIDENCE_UNAVAILABLE:
            "프로젝트 증거를 읽을 수 없어요. Git과 파일 읽기 권한을 확인한 뒤 다시 점검해 주세요. 구현 확인 요청을 자동으로 다시 보내지 않아요.",
          NOT_PREPARED: "확인할 준비 결과가 없어요. 내용을 검토하고 새 스냅샷을 준비해 주세요.",
          RUNTIME_UNAVAILABLE:
            "Runtime에 연결할 수 없어요. 환경 연결과 프로젝트 설정을 확인하고 상태를 새로고침해 주세요.",
          INVALID_RECEIPT:
            "실행 응답의 일치 여부를 확인할 수 없어요. 확인 요청을 다시 보내지 말고 현재 상태를 조회해 주세요.",
          REPREPARE_REQUIRED:
            "기존 준비 결과를 사용할 수 없어요. 현재 설정과 내용을 검토하고 새로 준비해 주세요.",
          STALE_REVISION:
            "작업 리비전이 바뀌었어요. 상태를 새로고침한 뒤 현재 내용을 검토해 주세요.",
          COMMAND_CONFLICT:
            "같은 요청 식별자가 다른 작업에 사용됐어요. 자동으로 다시 보내지 말고 현재 작업을 확인해 주세요.",
          RUN_MISMATCH:
            "요청한 실행과 현재 작업의 실행이 일치하지 않아요. 상태를 새로고침해 주세요.",
          APPROVAL_MISMATCH:
            "승인 요청이 현재 실행과 일치하지 않아요. 상태를 새로고침하고 현재 승인 내용을 다시 확인해 주세요.",
          ALREADY_CONFIRMED:
            "이미 확인을 요청한 작업이에요. 다시 보내지 말고 현재 실행 결과를 조회해 주세요.",
          ANALYSIS_UNAVAILABLE:
            "현재 분석을 시작할 수 없어요. 공급자 상태와 읽기 전용 조사 지원 여부를 확인해 주세요.",
          UNSUPPORTED_PROVIDER:
            "선택한 공급자는 읽기 전용 조사를 지원하지 않아요. 지원하는 공급자를 직접 선택해 주세요.",
          TERMINAL_ACTIVE:
            "이 체크아웃의 구현을 맡기기 전에 활성 터미널을 닫아 주세요. 구현은 시작하지 않았어요. 터미널 종료 후 작업 상태를 새로고침해 주세요.",
          RECOVERY_BUSY:
            "Runtime 소유 프로세스가 실행 중이라 복구하지 않았어요. 진행 상황을 새로고침해 주세요. 확인 요청을 다시 보내지 마세요.",
          RECOVERY_UNAVAILABLE:
            "이 Runtime은 작업 복구를 지원하지 않아요. 쓰기 보호는 유지돼요. Runtime을 명시적으로 업데이트하거나 소유 프로세스를 확인해 주세요.",
          RECOVERY_UNKNOWN:
            "이 확인 요청에 연결된 실행 허용 기록을 찾지 못했어요. 실행 응답을 새로 조회해 주세요. 확인을 다시 보내거나 결과를 추정하지 마세요.",
          RECOVERY_OWNER_UNPROVEN:
            "이 작업의 소유권을 확인할 수 없어요. 쓰기를 계속 차단하니 Runtime 소유 프로세스를 확인해 주세요. 복구는 잠금을 강제로 해제하지 않아요.",
          RECOVERY_STALE:
            "Runtime 소유자나 프로젝트 리비전이 바뀌었어요. 다시 복구를 요청하기 전에 작업 상태를 새로고침해 주세요.",
          RECOVERY_CONFLICT:
            "현재 Runtime 상태가 복구 요청과 충돌해요. 쓰기 차단을 유지하니 대상 작업과 소유 프로세스를 확인해 주세요.",
          DIRTY_SET_CHANGED:
            "검토한 뒤 변경 파일 목록이 바뀌어서 커밋하지 않았어요. 구현 준비를 다시 눌러 현재 목록을 확인해 주세요.",
          DIRTY_BASELINE_REFUSED:
            "이 변경은 기준 커밋에 포함할 수 없어요. 동의 여부와 Runtime 쓰기 상태, .ai/ 경로를 확인해 주세요. 아무것도 커밋하지 않았어요.",
          CLEANUP_UNPROVEN:
            "정리와 쓰기 잠금 해제를 확인하지 못했어요. 체크아웃 보호를 유지해요. 새로고침은 증거 조회이며 구현 재시작이 아니에요.",
        }),
        withCode: (code: string, message: string) => `${code}: ${message}`,
        prepareRejected: (code: string, reason: string) =>
          `${code} (${reason}): 준비 요청이 거부됐으며 실행을 허용하지 않았어요.`,
        invalidPreview: "작업을 새로고침하고 Runtime 호환성을 확인한 뒤 새 스냅샷을 준비해 주세요.",
        standardRequired: (workflow: string) =>
          `통제 작업에는 ${workflow} 워크플로가 필요해요. Runtime 워크플로 설정을 검토하고 다시 준비해 주세요.`,
        bindingMismatch:
          "증상 수용 기준과 연결된 필수 등록 검사를 검토한 뒤 새 연결을 준비해 주세요.",
        invalidGoal: "목표만으로는 읽기 전용인지 수정인지 정할 수 없어요.",
        invalidCriteria: "수용 기준과 필수 등록 검사를 검토한 뒤 다시 준비해 주세요.",
        unsupportedWorkflow: (workflow: string) =>
          `이 목표에 필요한 워크플로는 통제 작업 화면에서 지원하지 않아요. 현재 화면은 ${workflow} 워크플로의 구현용이에요. 읽기 전용 조사는 분석 입력창을 사용하고, 다른 워크플로가 필요하면 프로젝트 설정의 통제 작업 설정을 확인해 주세요.`,
        dirtyWorkspace:
          "프로젝트에 커밋하지 않은 변경이 있어요. 아래 파일을 직접 정리하거나, 검토한 뒤 기준 커밋에 포함해 주세요.",
        projectChanged:
          "작업 상태를 새로고침하고 현재 프로젝트·Runtime 설정을 검토한 뒤 다시 준비해 주세요.",
        doctor: (command: string) =>
          `Runtime 호스트의 이 체크아웃에서 ${command}를 실행하고 준비 상태의 차단 사유를 해결한 뒤 다시 준비해 주세요. 이 진단은 모델 인증을 검증하지 않아요.`,
        unknown: (code: string) =>
          `${code}: 요청 결과를 확인하지 못했어요. 다른 작업 전에 상태를 새로고침하고 체크아웃·등록 검사·터미널 종료·공급자 설정·현재 리비전을 확인해 주세요. 이미 실행이 허용됐을 수 있으니 확인 요청을 다시 보내지 마세요.`,
        targetChanged:
          "TARGET_CHANGED: 이 대화에 해당하는 응답이 아니에요. 현재 작업 상태를 다시 조회해 주세요.",
      }),
      complex: freeze({
        statusNote: freeze<Readonly<Record<string, string>>>({
          HANDED_OFF: "구현을 마치고 검증 차례를 기다리고 있어요. 계획 순서대로 하나씩 검증해요.",
          STOPPING: "실행과 함께 중단 중이며 진행 중인 모든 작업의 종료를 기다리고 있어요.",
        }),
        failureNote: freeze<Readonly<Record<string, string>>>({
          RUN_STOPPED: "다른 작업이 실패했거나 실행이 중단되어 멈췄어요",
          CANCELLED: "실행과 함께 취소됐어요",
          OWNER_LOST: "Runtime 소유 프로세스가 종료됐어요. 자동 재개는 없어요",
        }),
        plan: "계획",
        planDigest: "계획 다이제스트",
        parentContract: "상위 작업 계약",
        parentDigest: "상위 다이제스트",
        orderedTasks: "순서가 정해진 복합 작업",
        dependsOn: (ids: string) => `선행 작업: ${ids}`,
        missingStatement: "설명 확인 불가",
        ownership: (claims: string) => `정확한 파일 담당 범위: ${claims}`,
        readOnlyOwnership: "없음(읽기 전용 작업)",
        taskChecks: (checks: string, maxRevisions: number) =>
          `작업 검사: ${checks} · 작업별 수정 횟수 ≤ ${maxRevisions}`,
        integrationPlan: (criteria: string, checks: string) =>
          `통합 검증: 수용 기준 ${criteria} · 모든 등록 검사 ${checks} · 독립적인 최종 검토와 새 최종 검사가 필요해요.`,
        limits: (
          tasks: number,
          invocations: number,
          tokens: number,
          revisions: number,
          maxParallel: number | null,
        ) =>
          `한도: ${tasks} 개 작업 · ${invocations} 회 워커 호출 · ${tokens} 개 공급자 보고 토큰 · ${revisions} 회 전체 수정${maxParallel === null ? "" : ` · 최대 ${maxParallel}개 작업 동시 구현(Runtime 설정, 읽기 전용)`}.`,
        parallelNote: (maxParallel: number) =>
          `선행 작업이 완료된 작업을 최대 ${maxParallel}개씩 함께 구현하고 이 순서대로 하나씩 검사·검토해요. 모두 하나의 Runtime 소유 실행에서 진행해요.`,
        sequentialNote: "하나의 Runtime 소유 실행에서 이 순서대로 하나씩 진행해요.",
        ownershipDisclaimer:
          "파일 담당 범위는 책임을 제한해요. 파일 접근 권한·정책 허용·승인은 아니에요.",
        unknownTask: "작업 미확인",
        executionAria: "복합 작업 실행",
        executionTitle: m(msg`복합 작업 실행 · Runtime 제공 상태`),
        currentObservation: "현재 관찰",
        historical: "과거 정보 · 현재 상태 아님",
        notOwned: "표시 전용 · 소유하지 않음",
        lastObserved: (when: string) =>
          `마지막으로 확인한 관찰: ${when}. 과거 데이터는 현재 실행 상태가 아니며 동작을 허용하지 않아요.`,
        unknownTime: "시각 미확인",
        officialResult: "공식 실행 결과:",
        phase: "단계",
        activeTask: (id: string) => ` · 활성 작업 ${id}`,
        wave: (tasks: string, maxParallel: number) =>
          `Runtime이 보고한 현재 병렬 작업 묶음: ${tasks} · 최대 ${maxParallel} 개를 동시에 구현하며 검사와 검토는 하나씩 진행해요.`,
        stopping: (cancelling: boolean, cleanup: string) =>
          `${cancelling ? "취소 요청됨" : "중단 중"}: Runtime이 모든 활성 작업을 멈추고 종료를 확인한 뒤 결과를 기록해요. 정리 상태: ${cleanup}.`,
        completedTasks: (completed: number, total: number) =>
          `완료한 개별 작업: ${completed} / ${total}.`,
        completionNeedsKernel:
          "개별 작업 완료는 실행 완료가 아니에요. 새 통합 검사·독립적인 최종 검토·새 최종 검사와 Kernel 판정이 필요해요.",
        completionOfficialOnly:
          "개별 작업 완료는 실행 완료가 아니에요. 위의 공식 실행 상태만 결과로 판단해요.",
        taskStatusAria: "복합 작업 상태",
        currentWave: "현재 병렬 묶음",
        taskUsage: (attempt: number, revisions: number, invocations: number, tokens: string) =>
          `시도 ${attempt} · 작업별 수정 횟수 ${revisions} · 워커 호출 ${invocations} · 보고된 토큰 ${tokens}`,
        taskEvidence: (selfCheck: string, review: string, test: string, freshness: string) =>
          `자체 검사 ${selfCheck} · 검토 ${review} · 테스트 ${test} · 증거 ${freshness}`,
        historicalCompletion: " (과거 작업 기록이며 현재 완료 증거가 아니에요)",
        changedFiles: (files: string) => `변경 파일: ${files}`,
        noRecord: "기록 없음",
        moreChangesUnknown: " · 추가 변경 미확인",
        failure: (code: string) => `실패: ${code}`,
        failureWithNote: (code: string, note: string) => `실패: ${code} · ${note}`,
        integration: "통합",
        integrationValue: (check: string, review: string, test: string, freshness: string) =>
          `검사 ${check} · 최종 검토 ${review} · 최종 테스트 ${test} · 증거 ${freshness}`,
        integrationWorkspace: "통합 작업 공간",
        notCollected: "수집되지 않음",
        integrationFailure: "통합 실패",
        workerCalls: "워커 호출",
        providerTokens: "공급자가 보고한 토큰",
        totalRevisions: "전체 작업 횟수(리비전)",
        budget: "예산",
        cleanupWriter: "정리 상태 / 쓰기 잠금 존재",
        workspaceChanges: "작업 공간 변경",
        partialKept: "일부 변경 보존됨",
        partialNone: "일부 변경 보고 없음",
        changeSetUnknown: " · 변경 집합 미확인",
        runFailure: "실행 실패",
        cleanupUnconfirmed:
          "정리가 확인되지 않아 직접 점검할 때까지 쓰기 잠금을 유지해요. 자동 재개·정리 재시도·되돌리기는 없어요.",
        noAutoRevert:
          "완료한 작업을 포함해 일부 변경을 자동으로 되돌리지 않아요. 계획이 확정돼 있어 이 화면에서 작업을 재시도·건너뛰기·순서 변경·완료 처리할 수 없어요.",
      }),
    }),
  }),
});
