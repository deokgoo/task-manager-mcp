import { z } from "zod";
import { searchTasksWithCommand } from "../../models/taskModel.js";
import { DETAIL_MESSAGES } from "../../messages/index.js";
import { TaskStatus } from "../../types/index.js";

// 작업 상세 정보 조회 파라미터
// Get parameters for full task details
export const getTaskDetailSchema = z.object({
  taskId: z
    .string()
    .min(1, {
      message: "작업ID가 비어있습니다. 유효한 작업ID를 제공해 주세요.",
      // Task ID cannot be empty, please provide a valid task ID
    })
    .describe("상세정보를 확인할 작업ID"),
    // Task ID for which details are to be viewed
});

// 작업 상세 정보 조회
// Get complete task details
export async function getTaskDetail({
  taskId,
}: z.infer<typeof getTaskDetailSchema>) {
  try {
    // searchTasksWithCommand를 사용하여 메모리 영역 작업 검색 구현
    // Use searchTasksWithCommand to implement memory area task search
    // isId를 true로 설정하여 ID로 검색; 페이지 1, 페이지 크기 1
    // Set isId to true to indicate search by ID; page number is 1, page size is 1
    const result = await searchTasksWithCommand(taskId, true, 1, 1);

    // 작업을 찾을 수 없는 경우
    // Check if task was found
    if (result.tasks.length === 0) {
      return {
        content: [
          {
            type: "text" as const,
            text: DETAIL_MESSAGES.notFound(taskId),
          },
        ],
        isError: true,
      };
    }

    // 찾은 작업 (첫 번째이자 유일한 작업)
    // Get the found task (the first and only one)
    const task = result.tasks[0];

    // 간단한 작업 상세 정보 표시 생성 - Trello 스타일
    // Generate simple task detail display - Trello style
    let detailText = `# 작업 상세 정보\n\n`;

    // 기본 정보
    detailText += `**작업 이름**: ${task.name}\n`;
    detailText += `**작업 ID**: \`${task.id}\`\n`;

    // 상태 이모지 추가
    const statusEmoji = {
      [TaskStatus.PENDING]: '⏳',
      [TaskStatus.IN_PROGRESS]: '🔄',
      [TaskStatus.COMPLETED]: '✅',
      [TaskStatus.BLOCKED]: '🚫'
    };
    detailText += `**상태**: ${statusEmoji[task.status] || ''} ${task.status}\n`;

    if (task.agent) {
      detailText += `**담당자**: ${task.agent}\n`;
    }

    detailText += `**생성일**: ${task.createdAt.toLocaleString()}\n`;
    detailText += `**수정일**: ${task.updatedAt.toLocaleString()}\n`;

    if (task.completedAt) {
      detailText += `**완료일**: ${task.completedAt.toLocaleString()}\n`;
    }

    detailText += `\n## 작업 설명\n${task.description}\n`;

    if (task.notes) {
      detailText += `\n## 추가 메모\n${task.notes}\n`;
    }

    if (task.dependencies && task.dependencies.length > 0) {
      detailText += `\n## 의존 작업\n`;
      task.dependencies.forEach((dep, index) => {
        detailText += `${index + 1}. ${dep.taskId}\n`;
      });
    }

    if (task.relatedFiles && task.relatedFiles.length > 0) {
      detailText += `\n## 관련 파일\n`;
      task.relatedFiles.forEach((file, index) => {
        detailText += `${index + 1}. **${file.type}**: ${file.path}`;
        if (file.description) {
          detailText += ` - ${file.description}`;
        }
        detailText += `\n`;
      });
    }

    if (task.summary) {
      detailText += `\n## 완료 요약\n${task.summary}\n`;
    }

    return {
      content: [
        {
          type: "text" as const,
          text: detailText,
        },
      ],
    };
  } catch (error) {
    return {
      content: [
        {
          type: "text" as const,
          text: DETAIL_MESSAGES.error,
        },
      ],
      isError: true,
    };
  }
}
