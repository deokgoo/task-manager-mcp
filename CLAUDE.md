# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 프로젝트 개요

MCP Task Master는 **Trello 스타일의 단순하고 효율적인 작업 관리 도구**입니다. 복잡한 LLM 의존적 기능을 제거하고, 순수한 MCP(Model Context Protocol) 기능에 집중하여 진정한 MCP의 효율성을 구현합니다.

### 🎯 핵심 특징
- **단순함**: Trello 수준의 직관적인 CRUD 작업 관리
- **효율성**: 19개 도구에서 11개 도구로 축소 (42% 감소)
- **순수 MCP**: LLM 분석 대신 MCP 본연의 기능에 집중
- **이중 언어**: 한국어/영어 지원
- **실시간 Dashboard**: React 기반 웹 인터페이스

## 핵심 기술 스택

- **언어**: TypeScript (ES Module)
- **런타임**: Node.js 18+
- **주요 라이브러리**:
  - `@modelcontextprotocol/sdk`: MCP 서버 구현
  - `express`: 웹 서버 (Dashboard GUI)
  - `zod`: 데이터 검증 및 스키마 정의
  - `uuid`: 고유 ID 생성
  - `dotenv`: 환경 변수 관리

## 빌드 및 개발 명령어

### 일반적인 개발 워크플로우
```bash
# 의존성 설치
npm install

# TypeScript 컴파일 및 빌드
npm run build

# 개발 모드 실행 (ts-node 사용)
npm run dev

# 프로덕션 실행
npm run start

# 테스트 실행
npm run test

# 테스트 커버리지
npm run test:coverage
```

### 특별한 빌드 과정
`npm run build` 명령어는 다음을 수행합니다:
1. TypeScript 컴파일 (`tsc`)
2. 템플릿 마크다운 파일들을 dist로 복사 (`copyfiles`)
3. 정적 웹 파일들을 dist로 복사
4. 실행 파일에 shebang 추가 (`node scripts/add-shebang.js`)

## 프로젝트 아키텍처

### 핵심 디렉토리 구조
```
src/
├── index.ts                 # MCP 서버 진입점 및 11개 도구 등록
├── models/                  # 단순화된 데이터 모델
│   └── taskModel.ts        # Task 인터페이스 및 CRUD 함수들
├── messages/                # 다국어 메시지 시스템 🆕
│   ├── index.ts           # 언어 감지 및 메시지 로더
│   ├── korean.ts          # 한국어 메시지
│   └── english.ts         # 영어 메시지
├── prompts/                 # 템플릿 파일 저장 (최소화됨)
│   ├── loader.ts          # 템플릿 로딩 시스템
│   └── templates_ko/      # 한국어 템플릿 (Dashboard용만 유지)
├── tools/                   # 11개 MCP 도구 구현체
│   ├── task/              # 7개 핵심 작업 관리 도구
│   │   ├── listTasks.ts      # 작업 목록 조회
│   │   ├── executeTask.ts    # 단순화된 작업 실행 가이드
│   │   ├── deleteTask.ts     # 작업 삭제
│   │   ├── clearAllTasks.ts  # 전체 작업 삭제
│   │   ├── updateTask.ts     # 작업 내용 수정
│   │   ├── queryTask.ts      # 작업 검색
│   │   └── getTaskDetail.ts  # 작업 상세 조회
│   └── dashboard/         # 6개 Dashboard 관리 도구
│       ├── startDashboard.ts     # 대시보드 서버 시작
│       ├── stopDashboard.ts      # 대시보드 서버 정지
│       ├── statusDashboard.ts    # 대시보드 상태 확인
│       ├── listDashboardProjects.ts    # 프로젝트 목록
│       ├── addDashboardProject.ts      # 프로젝트 추가
│       └── createTasksInProject.ts     # 프로젝트 작업 생성
├── types/                   # 단순화된 타입 정의
│   └── index.ts            # Task, TaskStatus 등 핵심 타입만 유지
├── utils/                   # 공통 유틸리티
│   ├── agentMatcher.ts     # AI Agent 매칭 로직
│   ├── fileLoader.ts       # 파일 처리
│   ├── paths.ts           # 경로 관리
│   └── regex.ts           # 정규표현식 패턴
└── web/                    # 웹 서버 (Dashboard용)
    └── webServer.ts        # Express 서버 구현
```

### 제거된 복잡한 구조들
다음 복잡한 구조들이 단순화 과정에서 제거되었습니다:
- ❌ `src/tools/task/planTask.ts` - 복잡한 작업 계획
- ❌ `src/tools/task/analyzeTask.ts` - 코드베이스 분석
- ❌ `src/tools/task/splitTasks.ts` - 작업 분해 (대용량 파일)
- ❌ `src/tools/task/verifyTask.ts` - 복잡한 품질 검증
- ❌ `src/tools/task/reflectTask.ts` - 작업 회고
- ❌ `src/tools/thought/processThought.ts` - 사고 과정 처리
- ❌ `src/tools/research/researchMode.ts` - 연구 모드
- ❌ `src/tools/project/initProjectRules.ts` - 프로젝트 규칙
- ❌ `src/prompts/generators/` - 복잡한 프롬프트 생성기들
- ❌ `src/prompts/templates_en/` / `templates_zh/` - 다중 언어 템플릿

## MCP 도구 시스템 (11개)

### 💼 핵심 작업 관리 도구 (7개)
1. **`list_tasks`**: 모든 작업 목록을 상태별로 조회
   - 함수: `listTasks({ status })`
   - Trello 스타일 이모지와 함께 표시

2. **`execute_task`**: 간소화된 작업 실행 가이드 제공
   - 함수: `executeTask({ taskId })`
   - 복잡한 분석 대신 기본적인 실행 정보만 제공

3. **`get_task_detail`**: 특정 작업의 상세 정보 조회
   - 함수: `getTaskDetail({ taskId })`
   - 작업 이름, 설명, 상태, 담당자, 관련 파일 등

4. **`query_task`**: 키워드 기반 작업 검색
   - 함수: `queryTask({ query, isId?, page?, pageSize? })`
   - ID 검색 또는 키워드 검색 지원

5. **`update_task`**: 작업 내용 수정
   - 함수: `updateTaskContent({ taskId, name?, description?, notes?, dependencies?, relatedFiles?, agent? })`
   - 부분 업데이트 지원

6. **`delete_task`**: 특정 작업 삭제
   - 함수: `deleteTask({ taskId })`
   - 의존성 체크 포함

7. **`clear_all_tasks`**: 모든 작업 삭제 (백업 포함)
   - 함수: `clearAllTasks({ confirm })`
   - 안전장치로 명시적 확인 필요

### 📊 Dashboard 관리 도구 (6개)
1. **`start_dashboard`**: 웹 대시보드 서버 시작
   - 함수: `startDashboard({ host?, port? })`
   - React 기반 GUI 인터페이스 제공

2. **`stop_dashboard`**: 대시보드 서버 정지
   - 함수: `stopDashboard()`
   - 안전한 서버 종료

3. **`status_dashboard`**: 대시보드 서버 상태 확인
   - 함수: `statusDashboard()`
   - 실행 상태, PID, 포트 정보 제공

4. **`list_dashboard_projects`**: Dashboard 프로젝트 목록 조회
   - 함수: `listDashboardProjects()`
   - 등록된 모든 프로젝트 정보

5. **`add_dashboard_project`**: 새 프로젝트 추가
   - 함수: `addDashboardProject({ name, filePath?, projectRoot? })`
   - Dashboard에 프로젝트 등록

6. **`create_tasks_in_project`**: 프로젝트별 작업 생성
   - 함수: `createTasksInProject({ projectName, tasks, overwriteExisting? })`
   - MCP와 Dashboard 동시 연동

## 단순화된 데이터 모델

### Task 인터페이스 (간소화됨)
```typescript
interface Task {
  id: string;                    // UUID
  name: string;                  // 작업 이름
  description: string;           // 작업 설명
  notes?: string;               // 추가 메모
  status: TaskStatus;           // 상태 (pending, in_progress, completed, blocked)
  dependencies: TaskDependency[]; // 의존성 목록
  createdAt: Date;              // 생성일
  updatedAt: Date;              // 수정일
  completedAt?: Date;           // 완료일
  summary?: string;             // 완료 요약
  relatedFiles?: RelatedFile[]; // 관련 파일들
  agent?: string;              // 담당자 (단순 문자열)
}
```

### 제거된 복잡한 필드들
- ❌ `analysisResult` - LLM 기반 분석 결과
- ❌ `implementationGuide` - 복잡한 구현 가이드
- ❌ `verificationCriteria` - 품질 검증 기준
- ❌ `complexity` - 복잡도 평가 시스템

## 메시지 시스템 🆕

복잡한 140+ 템플릿 파일 시스템을 단순한 직접 메시지 시스템으로 교체:

### 언어 지원
- **한국어** (`korean.ts`): 기본 언어
- **영어** (`english.ts`): 국제 사용자용
- 환경 변수 `LANG`로 언어 선택 가능

### 메시지 구조
```typescript
export const TOOL_DESCRIPTIONS = {
  executeTask: "작업을 실행하고 기본 구현 가이드를 제공합니다...",
  listTasks: "현재 등록된 모든 작업 목록을 조회합니다...",
  // ... 11개 도구 설명
};

export const LIST_MESSAGES = {
  header: "# 작업 관리 대시보드",
  notFound: "등록된 작업이 없습니다.",
  // ... 상황별 메시지들
};
```

## 환경 설정

### 필수 환경 변수
```bash
# 작업 데이터 저장 디렉토리 (절대 경로)
DATA_DIR=/path/to/data/storage

# 언어 설정 (ko, en)
LANG=ko

# 웹 GUI 활성화 (선택사항)
ENABLE_GUI=false
WEB_PORT=3000
```

### MCP 클라이언트 설정 예시
`.mcp.json` 파일:
```json
{
  "mcpServers": {
    "task-master": {
      "command": "node",
      "args": ["/path/to/dist/index.js"],
      "env": {
        "DATA_DIR": "/path/to/task_master_data",
        "LANG": "ko",
        "ENABLE_GUI": "false"
      }
    }
  }
}
```

## 핵심 함수 목록

### taskModel.ts - 데이터 레이어
```typescript
// CRUD 함수들
export async function getAllTasks(): Promise<Task[]>
export async function getTaskById(taskId: string): Promise<Task | null>
export async function createTask(taskData: CreateTaskData): Promise<string>
export async function updateTaskContent(taskId: string, updates: Partial<Task>): Promise<UpdateResult>
export async function deleteTaskById(taskId: string): Promise<boolean>
export async function clearAllTasks(): Promise<{ backupPath: string }>

// 검색 함수들
export async function searchTasksWithCommand(query: string, isId: boolean, page: number, pageSize: number): Promise<SearchResult>
export async function batchCreateOrUpdateTasks(tasks: CreateTaskData[], mode: 'append' | 'overwrite'): Promise<Task[]>
```

### 각 도구별 메인 함수
```typescript
// src/tools/task/
export async function listTasks({ status }: ListTasksInput)
export async function executeTask({ taskId }: ExecuteTaskInput)
export async function getTaskDetail({ taskId }: GetTaskDetailInput)
export async function queryTask({ query, isId, page, pageSize }: QueryTaskInput)
export async function updateTaskContent({ taskId, name, description, ... }: UpdateTaskInput)
export async function deleteTask({ taskId }: DeleteTaskInput)
export async function clearAllTasks({ confirm }: ClearAllTasksInput)

// src/tools/dashboard/
export async function startDashboard({ host, port }: StartDashboardInput)
export async function stopDashboard(): Promise<void>
export async function statusDashboard(): Promise<DashboardStatus>
export async function listDashboardProjects(): Promise<ProjectList>
export async function addDashboardProject({ name, filePath, projectRoot }: AddProjectInput)
export async function createTasksInProject({ projectName, tasks, overwriteExisting }: CreateTasksInput)
```

## 개발 시 주의사항

### TypeScript 설정
- `strict: true` 모드 사용 - 모든 타입 에러는 해결되어야 함
- ES Module (`"type": "module"`) 사용
- NodeNext 모듈 해상도 사용

### 코딩 규칙 준수
- 2 스페이스 인덴테이션 (탭 금지)
- 함수/변수는 camelCase, 클래스/인터페이스는 PascalCase
- 모든 함수와 변수에 명시적 타입 명시
- `any` 타입 사용 금지 (예외적인 경우 주석으로 설명)
- 단일 책임 원칙 준수

### 파일 수정 시 영향 범위
- **`src/models/taskModel.ts`** 수정 시: 모든 도구 파일에 영향
- **`src/messages/`** 수정 시: 모든 도구의 출력 메시지 변경
- **`src/index.ts`** 수정 시: MCP 서버 등록 정보 변경
- **`src/types/index.ts`** 수정 시: 전체 프로젝트 타입 시스템 영향

### Dashboard 도구 (React 기반)
`tools/task-viewer/` 디렉토리에는 React 기반의 웹 인터페이스가 포함:
```bash
# Dashboard 개발 실행
cd tools/task-viewer
npm install
npm run start:all
# http://localhost:5173 에서 접근 가능

# MCP 서버와 Dashboard 동시 연동 테스트
npm run build         # MCP 서버 빌드
node dist/index.js    # MCP 서버 실행
# 별도 터미널에서 Dashboard 실행
```

## 테스팅

- **단위 테스트**: Vitest를 사용한 각 도구별 테스트
- **통합 테스트**: MCP 서버와 Dashboard 연동 테스트
- **타입 테스트**: TypeScript 엄격 모드로 컴파일 검증
- 새로운 기능이나 버그 수정 시 테스트 작성 필수

## Git 워크플로우

- 기능 브랜치 사용 (`feature/`, `fix/` 접두사)
- Conventional Commits 형식 준수
- `CHANGELOG.md` 업데이트 필요 시 명시적 업데이트
- `dist/` 디렉토리는 수정 금지 (컴파일된 산출물)

## 성능 최적화

### 단순화 효과
- **도구 수**: 19개 → 11개 (42% 감소)
- **코드 크기**: ~49KB 복잡한 로직 제거
- **템플릿 파일**: 140+ 파일 → 직접 메시지 시스템
- **언어 지원**: 3개 → 2개 언어 (유지보수 부담 감소)
- **메모리 사용량**: 복잡한 프롬프트 시스템 제거로 감소

## 보안 고려사항

- `.env` 파일에 민감한 정보 저장, 버전 관리에서 제외
- 사용자 입력은 반드시 Zod 스키마를 통해 검증
- Dashboard 접근은 로컬호스트만 허용 (기본값)
- API 키나 토큰을 코드에 직접 포함 금지
- 작업 데이터는 JSON 파일로 로컬 저장, 외부 전송 없음

---

## 🚀 빠른 시작 가이드

1. **설치 및 빌드**
   ```bash
   npm install && npm run build
   ```

2. **환경 설정**
   ```bash
   export DATA_DIR="/path/to/your/data"
   export LANG="ko"
   ```

3. **MCP 서버 실행**
   ```bash
   node dist/index.js
   ```

4. **Dashboard 실행** (선택사항)
   ```bash
   cd tools/task-viewer && npm run start:all
   ```

이제 11개의 간단하고 효율적인 MCP 도구로 Trello 수준의 작업 관리를 경험하세요! ✨