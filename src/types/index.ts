// 任務狀態枚舉：定義任務在工作流程中的當前階段
// Task status enumeration: Defines the current stage of tasks in the workflow
export enum TaskStatus {
  PENDING = "pending", // 已創建但尚未開始執行的任務
  // PENDING = "pending", // Created but not yet started tasks
  IN_PROGRESS = "in_progress", // 當前正在執行的任務
  // IN_PROGRESS = "in_progress", // Currently executing tasks
  COMPLETED = "completed", // 已成功完成並通過驗證的任務
  // COMPLETED = "completed", // Successfully completed and verified tasks
  BLOCKED = "blocked", // 由於依賴關係而暫時無法執行的任務
  // BLOCKED = "blocked", // Tasks temporarily unable to execute due to dependencies
}

// 任務依賴關係：定義任務之間的前置條件關係
// Task dependency: Defines prerequisite relationships between tasks
export interface TaskDependency {
  taskId: string; // 前置任務的唯一標識符，當前任務執行前必須完成此依賴任務
  // taskId: string; // Unique identifier of prerequisite task, must be completed before current task execution
}

// 相關文件類型：定義文件與任務的關係類型
// Related file type: Defines the relationship type between files and tasks
export enum RelatedFileType {
  TO_MODIFY = "TO_MODIFY", // 需要在任務中修改的文件
  // TO_MODIFY = "TO_MODIFY", // Files that need to be modified in the task
  REFERENCE = "REFERENCE", // 任務的參考資料或相關文檔
  // REFERENCE = "REFERENCE", // Reference materials or related documents for the task
  CREATE = "CREATE", // 需要在任務中建立的文件
  // CREATE = "CREATE", // Files that need to be created in the task
  DEPENDENCY = "DEPENDENCY", // 任務依賴的組件或庫文件
  // DEPENDENCY = "DEPENDENCY", // Components or library files that the task depends on
  OTHER = "OTHER", // 其他類型的相關文件
  // OTHER = "OTHER", // Other types of related files
}

// 相關文件：定義任務相關的文件信息
// Related file: Defines file information related to tasks
export interface RelatedFile {
  path: string; // 文件路徑，可以是相對於項目根目錄的路徑或絕對路徑
  // path: string; // File path, can be relative to project root or absolute path
  type: RelatedFileType; // 文件與任務的關係類型
  // type: RelatedFileType; // Relationship type between file and task
  description?: string; // 文件的補充描述，說明其與任務的具體關係或用途
  // description?: string; // Supplementary description of the file, explaining its specific relationship or purpose with the task
  lineStart?: number; // 相關代碼區塊的起始行（選填）
  // lineStart?: number; // Starting line of related code block (optional)
  lineEnd?: number; // 相關代碼區塊的結束行（選填）
  // lineEnd?: number; // Ending line of related code block (optional)
}

// 任務介面：定義任務的完整數據結構
// Task interface: Defines the complete data structure of tasks
export interface Task {
  id: string; // 任務的唯一標識符
  // id: string; // Unique identifier of the task
  name: string; // 簡潔明確的任務名稱
  // name: string; // Concise and clear task name
  description: string; // 詳細的任務描述，包含實施要點和驗收標準
  // description: string; // Detailed task description, including implementation points and acceptance criteria
  notes?: string; // 補充說明、特殊處理要求或實施建議（選填）
  // notes?: string; // Supplementary notes, special handling requirements or implementation suggestions (optional)
  status: TaskStatus; // 任務當前的執行狀態
  // status: TaskStatus; // Current execution status of the task
  dependencies: TaskDependency[]; // 任務的前置依賴關係列表
  // dependencies: TaskDependency[]; // List of prerequisite dependencies for the task
  createdAt: Date; // 任務創建的時間戳
  // createdAt: Date; // Timestamp when the task was created
  updatedAt: Date; // 任務最後更新的時間戳
  // updatedAt: Date; // Timestamp of last task update
  completedAt?: Date; // 任務完成的時間戳（僅適用於已完成的任務）
  // completedAt?: Date; // Timestamp when task was completed (only for completed tasks)
  summary?: string; // 任務完成摘要，簡潔描述實施結果和重要決策（僅適用於已完成的任務）
  // summary?: string; // Task completion summary, briefly describing implementation results and important decisions (only for completed tasks)
  relatedFiles?: RelatedFile[]; // 與任務相關的文件列表（選填）
  // relatedFiles?: RelatedFile[]; // List of files related to the task (optional)

  // 담당자 정보 - 단순화된 담당자 필드
  // Assignee information - simplified assignee field
  agent?: string; // 작업 담당자 또는 팀
  // agent?: string; // Task assignee or team
}

// 단순화된 타입 정의 완료 - Simplified type definitions completed
// 복잡한 분석 기능들 제거됨 - Complex analysis features removed
