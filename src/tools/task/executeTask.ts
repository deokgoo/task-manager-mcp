import { z } from "zod";
import { UUID_V4_REGEX } from "../../utils/regex.js";
import {
  getTaskById,
  updateTaskStatus,
  canExecuteTask,
} from "../../models/taskModel.js";
import { TaskStatus } from "../../types/index.js";

// 執行任務工具
// Execute task tool
export const executeTaskSchema = z.object({
  taskId: z
    .string()
    .regex(UUID_V4_REGEX, {
      message: "任務ID格式無效，請提供有效的UUID v4格式",
      // Task ID format is invalid, please provide a valid UUID v4 format
    })
    .describe("待執行任務的唯一標識符，必須是系統中存在的有效任務ID"),
    // Unique identifier of the task to be executed, must be a valid task ID that exists in the system
});

export async function executeTask({
  taskId,
}: z.infer<typeof executeTaskSchema>) {
  try {
    // 檢查任務是否存在
    // Check if task exists
    const task = await getTaskById(taskId);
    if (!task) {
      return {
        content: [
          {
            type: "text" as const,
            text: `找不到ID為 \`${taskId}\` 的任務。請確認ID是否正確。`,
            // Cannot find task with ID `${taskId}`. Please confirm if the ID is correct.
          },
        ],
      };
    }

    // 檢查任務是否可以執行（依賴任務都已完成）
    // Check if task can be executed (all dependency tasks are completed)
    const executionCheck = await canExecuteTask(taskId);
    if (!executionCheck.canExecute) {
      const blockedByTasksText =
        executionCheck.blockedBy && executionCheck.blockedBy.length > 0
          ? `被以下未完成的依賴任務阻擋: ${executionCheck.blockedBy.join(", ")}`
          // Blocked by the following incomplete dependency tasks: ${executionCheck.blockedBy.join(", ")}
          : "無法確定阻擋原因";
          // Unable to determine blocking reason

      return {
        content: [
          {
            type: "text" as const,
            text: `任務 "${task.name}" (ID: \`${taskId}\`) 目前無法執行。${blockedByTasksText}`,
            // Task "${task.name}" (ID: `${taskId}`) cannot be executed currently. ${blockedByTasksText}
          },
        ],
      };
    }

    // 如果任務已經標記為「進行中」，提示用戶
    // If task is already marked as "in progress", prompt user
    if (task.status === TaskStatus.IN_PROGRESS) {
      return {
        content: [
          {
            type: "text" as const,
            text: `任務 "${task.name}" (ID: \`${taskId}\`) 已經處於進行中狀態。`,
            // Task "${task.name}" (ID: `${taskId}`) is already in progress status.
          },
        ],
      };
    }

    // 如果任務已經標記為「已完成」，提示用戶
    // If task is already marked as "completed", prompt user
    if (task.status === TaskStatus.COMPLETED) {
      return {
        content: [
          {
            type: "text" as const,
            text: `任務 "${task.name}" (ID: \`${taskId}\`) 已經標記為完成。如需重新執行，請先使用 delete_task 刪除該任務並重新創建。`,
            // Task "${task.name}" (ID: `${taskId}`) is already marked as completed. If you need to re-execute, please first use delete_task to delete the task and recreate it.
          },
        ],
      };
    }

    // 更新任務狀態為「進行中」
    // Update task status to "in progress"
    await updateTaskStatus(taskId, TaskStatus.IN_PROGRESS);

    // 生成简单的任务执行指南 - Trello 风格
    // Generate simple task execution guide - Trello style
    let responseText = `# 任务执行指南\n\n`;
    responseText += `**任务名称**: ${task.name}\n`;
    responseText += `**任务ID**: \`${task.id}\`\n`;
    responseText += `**当前状态**: 进行中 🔄\n\n`;

    responseText += `## 任务描述\n${task.description}\n\n`;

    if (task.notes) {
      responseText += `## 附加说明\n${task.notes}\n\n`;
    }

    if (task.agent) {
      responseText += `**负责人**: ${task.agent}\n\n`;
    }

    if (task.dependencies && task.dependencies.length > 0) {
      responseText += `## 依赖任务\n`;
      responseText += `所有依赖任务都已完成，可以开始执行此任务。\n\n`;
    }

    if (task.relatedFiles && task.relatedFiles.length > 0) {
      responseText += `## 相关文件\n`;
      task.relatedFiles.forEach((file, index) => {
        responseText += `${index + 1}. **${file.type}**: ${file.path}`;
        if (file.description) {
          responseText += ` - ${file.description}`;
        }
        responseText += `\n`;
      });
      responseText += `\n`;
    }

    responseText += `## 下一步操作\n`;
    responseText += `1. 完成任务描述中的要求\n`;
    responseText += `2. 如有需要，更新任务状态\n`;
    responseText += `3. 任务完成后，使用相关工具将状态更新为"已完成"`;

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
          text: `執行任務時發生錯誤: ${
            error instanceof Error ? error.message : String(error)
          }`,
          // Error occurred while executing task: ${error instanceof Error ? error.message : String(error)}
        },
      ],
    };
  }
}
