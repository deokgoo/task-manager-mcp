import { z } from "zod";
import {
  getAllTasks,
  clearAllTasks as modelClearAllTasks,
} from "../../models/taskModel.js";
import { CLEAR_ALL_MESSAGES } from "../../messages/index.js";

// 清除所有任務工具
// Clear all tasks tool
export const clearAllTasksSchema = z.object({
  confirm: z
    .boolean()
    .refine((val) => val === true, {
      message:
        "必須明確確認清除操作，請將 confirm 參數設置為 true 以確認此危險操作",
        // Must explicitly confirm clear operation, please set confirm parameter to true to confirm this dangerous operation
    })
    .describe("確認刪除所有未完成的任務（此操作不可逆）"),
    // Confirm deletion of all incomplete tasks (this operation is irreversible)
});

export async function clearAllTasks({
  confirm,
}: z.infer<typeof clearAllTasksSchema>) {
  // 안전 검사: 확인하지 않은 경우 작업 거부
  // Safety check: refuse operation if not confirmed
  if (!confirm) {
    return {
      content: [
        {
          type: "text" as const,
          text: CLEAR_ALL_MESSAGES.cancel,
        },
      ],
    };
  }

  // 실제로 지워야 할 작업이 있는지 확인
  // Check if there are actually tasks that need to be cleared
  const allTasks = await getAllTasks();
  if (allTasks.length === 0) {
    return {
      content: [
        {
          type: "text" as const,
          text: CLEAR_ALL_MESSAGES.empty,
        },
      ],
    };
  }

  // 삭제 작업 실행
  // Execute clear operation
  const result = await modelClearAllTasks();

  if (result.success) {
    return {
      content: [
        {
          type: "text" as const,
          text: CLEAR_ALL_MESSAGES.success(
            allTasks.length,
            allTasks.filter(task => task.status === 'completed').length,
            result.backupFile
          ),
        },
      ],
    };
  } else {
    return {
      content: [
        {
          type: "text" as const,
          text: CLEAR_ALL_MESSAGES.error(result.message || "Unknown error"),
        },
      ],
      isError: true,
    };
  }
}
