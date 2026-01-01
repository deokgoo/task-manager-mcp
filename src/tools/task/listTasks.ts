import { z } from "zod";
import { TaskStatus } from "../../types/index.js";
import { getAllTasks } from "../../models/taskModel.js";
import { LIST_MESSAGES } from "../../messages/index.js";

export const listTasksSchema = z.object({
  status: z
    .enum(["all", "pending", "in_progress", "completed"])
    .describe("要列出的任務狀態，可選擇 'all' 列出所有任務，或指定具體狀態"),
    // Task status to list, choose 'all' to list all tasks, or specify a specific status
});

// 작업 목록 조회 도구 - 단순화됨
// List tasks tool - simplified
export async function listTasks({ status }: z.infer<typeof listTasksSchema>) {
  try {
    const allTasks = await getAllTasks();

    // 상태별 필터링
    let filteredTasks;
    if (status === "all") {
      filteredTasks = allTasks;
    } else {
      const statusMap = {
        pending: TaskStatus.PENDING,
        in_progress: TaskStatus.IN_PROGRESS,
        completed: TaskStatus.COMPLETED,
      };
      filteredTasks = allTasks.filter(task => task.status === statusMap[status as keyof typeof statusMap]);
    }

    // 작업이 없는 경우
    if (filteredTasks.length === 0) {
      return {
        content: [
          {
            type: "text" as const,
            text: LIST_MESSAGES.notFound,
          },
        ],
      };
    }

    // 작업 목록 생성 - Trello 스타일
    let responseText = `${LIST_MESSAGES.header}\n\n`;

    // 상태별로 분류
    const completedTasks = filteredTasks.filter(task => task.status === TaskStatus.COMPLETED);
    const inProgressTasks = filteredTasks.filter(task => task.status === TaskStatus.IN_PROGRESS);
    const pendingTasks = filteredTasks.filter(task => task.status === TaskStatus.PENDING);
    const blockedTasks = filteredTasks.filter(task => task.status === TaskStatus.BLOCKED);

    // 완료된 작업
    if (completedTasks.length > 0) {
      responseText += `${LIST_MESSAGES.completedHeader}\n\n`;
      completedTasks.forEach((task, index) => {
        responseText += `${index + 1}. ✅ **${task.name}**\n`;
        responseText += `   ID: \`${task.id}\`\n`;
        if (task.agent) {
          responseText += `   담당자: ${task.agent}\n`;
        }
        if (task.completedAt) {
          responseText += `   완료일: ${task.completedAt.toLocaleDateString()}\n`;
        }
        responseText += `\n`;
      });
    }

    // 진행 중인 작업
    if (inProgressTasks.length > 0) {
      responseText += `${LIST_MESSAGES.inProgressHeader}\n\n`;
      inProgressTasks.forEach((task, index) => {
        responseText += `${index + 1}. 🔄 **${task.name}**\n`;
        responseText += `   ID: \`${task.id}\`\n`;
        if (task.agent) {
          responseText += `   담당자: ${task.agent}\n`;
        }
        responseText += `   수정일: ${task.updatedAt.toLocaleDateString()}\n`;
        responseText += `\n`;
      });
    }

    // 대기 중인 작업
    if (pendingTasks.length > 0) {
      responseText += `${LIST_MESSAGES.pendingHeader}\n\n`;
      pendingTasks.forEach((task, index) => {
        responseText += `${index + 1}. ⏳ **${task.name}**\n`;
        responseText += `   ID: \`${task.id}\`\n`;
        if (task.agent) {
          responseText += `   담당자: ${task.agent}\n`;
        }
        if (task.dependencies.length > 0) {
          responseText += `   의존성: ${task.dependencies.length}개\n`;
        }
        responseText += `\n`;
      });
    }

    // 차단된 작업
    if (blockedTasks.length > 0) {
      responseText += `## 🚫 차단된 작업\n\n`;
      blockedTasks.forEach((task, index) => {
        responseText += `${index + 1}. 🚫 **${task.name}**\n`;
        responseText += `   ID: \`${task.id}\`\n`;
        if (task.agent) {
          responseText += `   담당자: ${task.agent}\n`;
        }
        responseText += `\n`;
      });
    }

    responseText += `**총 작업 수**: ${filteredTasks.length}개\n`;

    return {
      content: [
        {
          type: "text" as const,
          text: responseText,
        },
      ],
    };
  } catch (error) {
    return {
      content: [
        {
          type: "text" as const,
          text: `작업 목록 조회 중 오류가 발생했습니다: ${
            error instanceof Error ? error.message : String(error)
          }`,
        },
      ],
      isError: true,
    };
  }
}
