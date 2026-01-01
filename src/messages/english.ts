/**
 * English message constants
 * Simple messages replacing the previous 140+ template files
 */

// Tool description messages - simplified Trello-style tools
export const TOOL_DESCRIPTIONS = {
  // Core task management tools
  executeTask: "Execute tasks and provide basic implementation guides. Provides step-by-step execution instructions.",
  listTasks: "List all currently registered tasks. Display tasks sorted by status and priority.",
  queryTask: "Search for tasks matching specific conditions. Find tasks using keywords, status, dates and various criteria.",
  getTaskDetail: "Retrieve detailed information for a specific task. Includes all task properties and related information.",
  updateTask: "Modify existing task information. Can update task content, status, related files, etc.",
  deleteTask: "Delete specified tasks. May be restricted if dependencies exist.",
  clearAllTasks: "Delete all tasks. Completed tasks are backed up before deletion.",

  // Dashboard management tools
  startDashboard: "Start dashboard server in background. Enables visual task management through web browser.",
  stopDashboard: "Stop running dashboard server. Completely terminates background server.",
  statusDashboard: "Check current status of dashboard server. Provides information about server running status, port, PID etc.",
  listDashboardProjects: "List all projects registered in dashboard. View detailed information for each project.",
  addDashboardProject: "Add new project to dashboard. Can configure project name, file path, project root.",
  createTasksInProject: "Create tasks in specified project. Add tasks to both Task Manager and Dashboard for integrated management."
};

// Task deletion related messages
export const DELETE_MESSAGES = {
  success: "Task successfully deleted.",
  notFound: (taskId: string) => `Task ID '${taskId}' not found. Please use list_tasks tool to verify valid task IDs.`,
  completed: "Completed tasks cannot be deleted. Completed tasks are protected for record preservation.",
  hasDependencies: (dependentTasks: string) => `Cannot delete this task as the following tasks depend on it: ${dependentTasks}`,
  error: "Error occurred while deleting task."
};

// Clear all tasks related messages
export const CLEAR_ALL_MESSAGES = {
  success: (totalCount: number, completedCount: number, backupFile?: string) =>
    `All tasks successfully deleted. ${totalCount} total tasks removed, ${completedCount} completed tasks backed up${backupFile ? `. Backup file: ${backupFile}` : ''}`,
  empty: "No tasks to delete.",
  cancel: "Task deletion cancelled.",
  backupInfo: (backupFile: string) => `Backup file automatically created: ${backupFile}`,
  error: (error: string) => `Error occurred while deleting tasks: ${error}`
};

// Task listing related messages
export const LIST_MESSAGES = {
  notFound: "No registered tasks found.",
  header: "# Task List",
  completedHeader: "## ✅ Completed Tasks",
  pendingHeader: "## ⏳ Pending Tasks",
  inProgressHeader: "## 🔄 In Progress Tasks"
};

// Task detail retrieval related messages
export const DETAIL_MESSAGES = {
  notFound: (taskId: string) => `Task ID '${taskId}' not found.`,
  error: "Error occurred while retrieving task.",
  dependencies: "No dependency tasks.",
  notes: "No additional notes.",
  completedSummary: "Task completed.",
  relatedFiles: "No related files.",
  implementationGuide: "No implementation guide.",
  verificationCriteria: "No verification criteria."
};

// Task update related messages
export const UPDATE_MESSAGES = {
  success: "Task successfully updated.",
  notFound: "Task not found.",
  completed: "Only summary and related files can be modified for completed tasks.",
  emptyUpdate: "No update content provided.",
  fileDetails: "File information updated.",
  validation: "Input validation failed."
};

// Task execution related messages
export const EXECUTE_MESSAGES = {
  analysisResult: "Analysis Results",
  complexity: "Task Complexity Assessment",
  dependencyTasks: "Dependency Tasks",
  notes: "No additional notes.",
  relatedFilesSummary: "Related Files Summary",
  verificationCriteria: "Verification Criteria"
};

// Search related messages
export const QUERY_MESSAGES = {
  notFound: "No tasks found matching search criteria.",
  header: "# Search Results"
};

// Thought processing related messages
export const THOUGHT_MESSAGES = {
  completed: "Thought process completed.",
  moreThought: "Additional thinking required."
};

// Complexity assessment messages
export const COMPLEXITY_MESSAGES = {
  low: "This task has low complexity.",
  medium: "This task has medium complexity.",
  high: "This task has high complexity.",
  veryHigh: "⚠️ This task has very high complexity."
};

// General messages
export const GENERAL_MESSAGES = {
  operationSuccessful: "Operation completed successfully.",
  systemError: "System error occurred.",
  invalidInput: "Invalid input value.",
  accessDenied: "Access denied."
};