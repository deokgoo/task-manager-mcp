/**
 * 한국어 메시지 상수들
 * 기존 140개 템플릿 파일을 대체하는 간단한 메시지들
 */

// 도구 설명 메시지들 - 단순화된 Trello 스타일 도구들
export const TOOL_DESCRIPTIONS = {
  // 핵심 작업 관리 도구들
  executeTask: "작업을 실행하고 기본적인 구현 가이드를 제공합니다. 단계별 실행 방법을 안내합니다.",
  listTasks: "현재 등록된 모든 작업 목록을 조회합니다. 상태별, 우선순위별로 작업을 정렬하여 표시합니다.",
  queryTask: "특정 조건에 맞는 작업을 검색합니다. 키워드, 상태, 날짜 등 다양한 조건으로 작업을 찾을 수 있습니다.",
  getTaskDetail: "특정 작업의 상세 정보를 조회합니다. 작업의 모든 속성과 관련 정보를 포함합니다.",
  updateTask: "기존 작업의 정보를 수정합니다. 작업 내용, 상태, 관련 파일 등을 업데이트할 수 있습니다.",
  deleteTask: "지정된 작업을 삭제합니다. 의존성이 있는 경우 삭제가 제한될 수 있습니다.",
  clearAllTasks: "모든 작업을 삭제합니다. 완료된 작업은 백업 후 삭제됩니다.",

  // 대시보드 관리 도구들
  startDashboard: "대시보드 서버를 백그라운드에서 시작합니다. 웹 브라우저에서 작업을 시각적으로 관리할 수 있습니다.",
  stopDashboard: "실행 중인 대시보드 서버를 중지합니다. 백그라운드에서 실행 중인 서버를 완전히 종료합니다.",
  statusDashboard: "대시보드 서버의 현재 상태를 확인합니다. 서버 실행 여부, 포트, PID 등의 정보를 제공합니다.",
  listDashboardProjects: "대시보드에 등록된 모든 프로젝트 목록을 조회합니다. 각 프로젝트의 상세 정보를 확인할 수 있습니다.",
  addDashboardProject: "대시보드에 새로운 프로젝트를 추가합니다. 프로젝트 이름, 파일 경로, 프로젝트 루트를 설정할 수 있습니다.",
  createTasksInProject: "지정한 프로젝트에 작업들을 생성합니다. Task Manager와 Dashboard에 동시에 작업을 추가하여 통합 관리할 수 있습니다."
};

// 작업 삭제 관련 메시지들
export const DELETE_MESSAGES = {
  success: "작업이 성공적으로 삭제되었습니다.",
  notFound: (taskId: string) => `작업 ID '${taskId}'를 찾을 수 없습니다. list_tasks 도구를 사용하여 유효한 작업 ID를 확인해주세요.`,
  completed: "완료된 작업은 삭제할 수 없습니다. 작업 기록 보존을 위해 완료된 작업은 보호됩니다.",
  hasDependencies: (dependentTasks: string) => `다음 작업들이 이 작업에 의존하고 있어 삭제할 수 없습니다: ${dependentTasks}`,
  error: "작업 삭제 중 오류가 발생했습니다."
};

// 전체 삭제 관련 메시지들
export const CLEAR_ALL_MESSAGES = {
  success: (totalCount: number, completedCount: number, backupFile?: string) =>
    `모든 작업이 성공적으로 삭제되었습니다. 총 ${totalCount}개 작업 삭제, ${completedCount}개 완료 작업 백업됨${backupFile ? `. 백업 파일: ${backupFile}` : ''}`,
  empty: "삭제할 작업이 없습니다.",
  cancel: "작업 삭제가 취소되었습니다.",
  backupInfo: (backupFile: string) => `백업 파일이 자동으로 생성되었습니다: ${backupFile}`,
  error: (error: string) => `작업 삭제 중 오류가 발생했습니다: ${error}`
};

// 작업 조회 관련 메시지들
export const LIST_MESSAGES = {
  notFound: "등록된 작업이 없습니다.",
  header: "# 작업 목록",
  completedHeader: "## ✅ 완료된 작업",
  pendingHeader: "## ⏳ 대기 중인 작업",
  inProgressHeader: "## 🔄 진행 중인 작업"
};

// 작업 상세 조회 관련 메시지들
export const DETAIL_MESSAGES = {
  notFound: (taskId: string) => `작업 ID '${taskId}'를 찾을 수 없습니다.`,
  error: "작업 조회 중 오류가 발생했습니다.",
  dependencies: "의존성 작업이 없습니다.",
  notes: "추가 메모가 없습니다.",
  completedSummary: "작업이 완료되었습니다.",
  relatedFiles: "관련 파일이 없습니다.",
  implementationGuide: "구현 가이드가 없습니다.",
  verificationCriteria: "검증 기준이 없습니다."
};

// 작업 업데이트 관련 메시지들
export const UPDATE_MESSAGES = {
  success: "작업이 성공적으로 업데이트되었습니다.",
  notFound: "작업을 찾을 수 없습니다.",
  completed: "완료된 작업은 요약과 관련 파일만 수정할 수 있습니다.",
  emptyUpdate: "업데이트할 내용이 제공되지 않았습니다.",
  fileDetails: "파일 정보가 업데이트되었습니다.",
  validation: "입력 값 검증에 실패했습니다."
};

// 작업 실행 관련 메시지들
export const EXECUTE_MESSAGES = {
  analysisResult: "분석 결과",
  complexity: "작업 복잡도 평가",
  dependencyTasks: "의존성 작업",
  notes: "추가 메모가 없습니다.",
  relatedFilesSummary: "관련 파일 요약",
  verificationCriteria: "검증 기준"
};

// 검색 관련 메시지들
export const QUERY_MESSAGES = {
  notFound: "검색 조건에 맞는 작업을 찾을 수 없습니다.",
  header: "# 검색 결과"
};

// 사고 처리 관련 메시지들
export const THOUGHT_MESSAGES = {
  completed: "사고 과정이 완료되었습니다.",
  moreThought: "추가 사고가 필요합니다."
};

// 복잡도 평가 메시지들
export const COMPLEXITY_MESSAGES = {
  low: "이 작업은 복잡도가 낮습니다.",
  medium: "이 작업은 중간 복잡도입니다.",
  high: "이 작업은 복잡도가 높습니다.",
  veryHigh: "⚠️ 이 작업은 매우 높은 복잡도입니다."
};

// 일반 메시지들
export const GENERAL_MESSAGES = {
  operationSuccessful: "작업이 성공적으로 완료되었습니다.",
  systemError: "시스템 오류가 발생했습니다.",
  invalidInput: "잘못된 입력값입니다.",
  accessDenied: "접근이 거부되었습니다."
};