import { z } from "zod";
import { spawn } from "child_process";
import path from "path";
import { promises as fs } from "fs";
import { fileURLToPath } from 'url';
import { loadPromptFromTemplate, generatePrompt, loadPrompt } from "../../prompts/loader.js";

// Get __dirname equivalent in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Task schema
const TaskSchema = z.object({
  title: z.string().describe("작업 제목"),
  description: z.string().optional().describe("작업 설명 (선택사항)"),
  priority: z.enum(["Low", "Medium", "High", "Highest"]).optional().default("Medium").describe("작업 우선순위"),
  status: z.enum(["pending", "in_progress", "completed"]).optional().default("pending").describe("작업 상태"),
  assignee: z.string().optional().describe("담당자 (선택사항)"),
  labels: z.array(z.string()).optional().default([]).describe("라벨 목록"),
  notes: z.string().optional().describe("추가 메모")
});

// Schema definition for createTasksInProject tool
export const createTasksInProjectSchema = z.object({
  projectName: z.string().describe("프로젝트 이름 (대시보드에서 사용할 프로젝트명)"),
  tasks: z.array(TaskSchema).min(1).describe("생성할 작업 목록"),
  overwriteExisting: z.boolean().optional().default(false).describe("기존 프로젝트 파일을 덮어쓸지 여부 (기본값: false - 추가 모드)")
});

export type CreateTasksInProjectInput = z.infer<typeof createTasksInProjectSchema>;

/**
 * 지정된 프로젝트에 작업들을 생성하여 Task Manager와 Dashboard에 동시 추가
 */
export async function createTasksInProject(input: CreateTasksInProjectInput): Promise<{
  content: Array<{ type: "text"; text: string }>;
}> {
  try {
    const { projectName, tasks, overwriteExisting = false } = input;

    return new Promise(async (resolve, reject) => {
      try {
        console.log(`[DEBUG] Starting task creation for project: ${projectName}, tasks: ${tasks.length}`);

        // 1단계: Task Manager에 작업 추가
        console.log('[DEBUG] Step 1: Adding to Task Manager...');
        try {
          await addToTaskManager(tasks, projectName);
          console.log('[DEBUG] Step 1 completed successfully');
        } catch (taskManagerError) {
          console.error('[DEBUG] Task Manager error:', taskManagerError);
          // 에러 메시지를 사용자가 볼 수 있도록 반환
          const errorMessage = `Task Manager 추가 실패: ${taskManagerError instanceof Error ? taskManagerError.message : String(taskManagerError)}`;
          return {
            content: [{ type: "text" as const, text: `❌ **프로젝트 작업 생성 실패**\n\n**오류 내용**: ${errorMessage}\n\n**프로젝트**: ${projectName}\n**작업 수**: ${tasks.length}개` }]
          };
        }

        // 2단계: Dashboard에 작업 추가
        console.log('[DEBUG] Step 2: Adding to Dashboard...');
        await addToDashboard(tasks, projectName, overwriteExisting);
        console.log('[DEBUG] Step 2 completed successfully');

        // 3단계: 성공 메시지 생성
        const template = await loadPromptFromTemplate('dashboard/createTasks/success.md');
        const filledTemplate = generatePrompt(template, {
          taskCount: tasks.length,
          projectName: projectName,
          tasks: tasks.map((task, index) => `${index + 1}. ${task.title}`).join('\n'),
          dashboardUrl: `http://localhost:9998/?profile=${projectName}&lang=ko-KR#projects`
        });

        resolve({
          content: [{ type: "text" as const, text: loadPrompt(filledTemplate, "CREATE_TASKS_IN_PROJECT") }]
        });
      } catch (error) {
        console.error('[DEBUG] Error occurred:', error);
        const errorTemplate = await loadPromptFromTemplate('dashboard/createTasks/error.md');
        const filledErrorTemplate = generatePrompt(errorTemplate, {
          error: error instanceof Error ? error.message : String(error),
          projectName: projectName,
          taskCount: tasks.length
        });
        resolve({
          content: [{ type: "text" as const, text: loadPrompt(filledErrorTemplate, "CREATE_TASKS_IN_PROJECT") }]
        });
      }
    });

  } catch (error) {
    const errorTemplate = await loadPromptFromTemplate('dashboard/createTasks/error.md');
    const filledErrorTemplate = generatePrompt(errorTemplate, {
      error: error instanceof Error ? error.message : String(error),
      projectName: input.projectName,
      taskCount: input.tasks.length
    });
    return {
      content: [{ type: "text" as const, text: loadPrompt(filledErrorTemplate, "CREATE_TASKS_IN_PROJECT") }]
    };
  }
}

// 헬퍼 함수들
async function addToTaskManager(tasks: any[], projectName: string): Promise<void> {
  if (tasks.length === 0) return Promise.resolve();

  console.log('[DEBUG] addToTaskManager called with tasks:', tasks.length);

  // 단순화된 작업 생성 시스템 사용
  // Use simplified task creation system
  const { batchCreateOrUpdateTasks } = await import('../../models/taskModel.js');

  console.log('[DEBUG] batchCreateOrUpdateTasks imported successfully');

  const taskModels = tasks.map(task => ({
    name: task.title,
    description: task.description || task.title,
    notes: task.notes || `프로젝트: ${projectName}, 우선순위: ${task.priority || 'Medium'}`,
    dependencies: [],
    relatedFiles: [],
    agent: task.assignee // dashboard의 assignee를 agent 필드로 매핑
  }));

  console.log('[DEBUG] Task models prepared for batchCreateOrUpdateTasks:', taskModels.length);

  try {
    const result = await batchCreateOrUpdateTasks(taskModels, 'append');

    console.log('[DEBUG] batchCreateOrUpdateTasks completed successfully');
    console.log('[DEBUG] Created tasks:', result.length);

  } catch (error) {
    console.error('[DEBUG] Error in batchCreateOrUpdateTasks:', error);
    throw new Error(`Task Manager 작업 추가 실패: ${error instanceof Error ? error.message : String(error)}`);
  }
}

async function addToDashboard(tasks: any[], projectName: string, overwriteExisting: boolean = false): Promise<void> {
  if (tasks.length === 0) return Promise.resolve();

  return new Promise(async (resolve, reject) => {
    // fs와 path는 이미 상단에서 import 됨

    // 프로젝트명을 파일명으로 사용 (kebab-case로 변환)
    const fileName = projectName.toLowerCase().replace(/\s+/g, '-');
    const filePath = path.join(__dirname, '../../../tools/task-viewer', `${fileName}-tasks.json`);

    try {
      const dashboardTasks = tasks.map((task, index) => {
        const now = new Date().toISOString();
        return {
          id: `${projectName.toUpperCase().replace(/\s+/g, '')}-${String(index + 1).padStart(3, '0')}`,
          title: task.title,
          description: task.description || task.title,
          status: task.status || 'pending',
          priority: task.priority || 'Medium',
          assignee: task.assignee || 'Unassigned',
          labels: task.labels || [],
          created: now,
          updated: now,
          jiraLink: '', // Dashboard에서는 JIRA 링크 없음
          notes: task.notes || `프로젝트: ${projectName}, 수동 생성됨`
        };
      });

      let finalTasks = dashboardTasks;

      if (!overwriteExisting) {
        try {
          // 기존 파일이 있으면 기존 작업과 병합
          const existingContent = await fs.readFile(filePath, 'utf8');
          const existingTasks = JSON.parse(existingContent);

          // 중복 제거: 같은 ID가 있으면 스킵, 없으면 추가
          const existingIds = new Set(existingTasks.map((task: any) => task.id));
          const newTasks = dashboardTasks.filter(task => !existingIds.has(task.id));
          finalTasks = [...existingTasks, ...newTasks];
        } catch (readError) {
          // 파일이 존재하지 않거나 읽기 오류인 경우, 새 파일 생성
        }
      }

      await fs.writeFile(filePath, JSON.stringify(finalTasks, null, 2), 'utf8');
      resolve();
    } catch (error) {
      reject(new Error(`Dashboard 파일 쓰기 실패: ${error instanceof Error ? error.message : String(error)}`));
    }
  });
}