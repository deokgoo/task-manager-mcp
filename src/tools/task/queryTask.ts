import { z } from "zod";
import { searchTasksWithCommand } from "../../models/taskModel.js";
import { QUERY_MESSAGES } from "../../messages/index.js";
import { TaskStatus } from "../../types/index.js";

// 查詢任務工具
// Query task tool
export const queryTaskSchema = z.object({
  query: z
    .string()
    .min(1, {
      message: "查詢內容不能為空，請提供任務ID或搜尋關鍵字",
      // Query content cannot be empty, please provide task ID or search keywords
    })
    .describe("搜尋查詢文字，可以是任務ID或多個關鍵字（空格分隔）"),
    // Search query text, can be task ID or multiple keywords (space-separated)
  isId: z
    .boolean()
    .optional()
    .default(false)
    .describe("指定是否為ID查詢模式，默認為否（關鍵字模式）"),
    // Specify whether it is ID query mode, default is false (keyword mode)
  page: z
    .number()
    .int()
    .positive()
    .optional()
    .default(1)
    .describe("分頁頁碼，默認為第1頁"),
    // Page number, default is page 1
  pageSize: z
    .number()
    .int()
    .positive()
    .min(1)
    .max(20)
    .optional()
    .default(5)
    .describe("每頁顯示的任務數量，默認為5筆，最大20筆"),
    // Number of tasks displayed per page, default is 5, maximum is 20
});

export async function queryTask({
  query,
  isId = false,
  page = 1,
  pageSize = 5,
}: z.infer<typeof queryTaskSchema>) {
  try {
    // searchTasksWithCommand를 사용하여 검색 실행
    // Execute search using searchTasksWithCommand
    const result = await searchTasksWithCommand(query, isId, page, pageSize);

    // 검색 결과가 없는 경우
    // If no search results
    if (result.tasks.length === 0) {
      return {
        content: [
          {
            type: "text" as const,
            text: QUERY_MESSAGES.notFound,
          },
        ],
      };
    }

    // 검색 결과 표시 생성 - Trello 스타일
    // Generate search results display - Trello style
    let responseText = `${QUERY_MESSAGES.header}\n\n`;
    responseText += `**검색어**: "${query}"\n`;
    responseText += `**페이지**: ${result.pagination.currentPage}/${result.pagination.totalPages}\n`;
    responseText += `**총 결과**: ${result.pagination.totalResults}개\n\n`;

    // 상태별 이모지
    const statusEmoji = {
      [TaskStatus.PENDING]: '⏳',
      [TaskStatus.IN_PROGRESS]: '🔄',
      [TaskStatus.COMPLETED]: '✅',
      [TaskStatus.BLOCKED]: '🚫'
    };

    result.tasks.forEach((task, index) => {
      const emoji = statusEmoji[task.status] || '';
      responseText += `## ${index + 1}. ${emoji} ${task.name}\n`;
      responseText += `**ID**: \`${task.id}\`\n`;
      responseText += `**상태**: ${task.status}\n`;
      if (task.agent) {
        responseText += `**담당자**: ${task.agent}\n`;
      }
      responseText += `**설명**: ${task.description.length > 100 ?
        task.description.substring(0, 100) + '...' : task.description}\n`;

      if (task.completedAt) {
        responseText += `**완료일**: ${task.completedAt.toLocaleDateString()}\n`;
      } else {
        responseText += `**수정일**: ${task.updatedAt.toLocaleDateString()}\n`;
      }
      responseText += `\n---\n\n`;
    });

    if (result.pagination.hasMore) {
      responseText += `더 많은 결과가 있습니다. 다음 페이지를 보려면 page=${page + 1}로 검색하세요.\n`;
    }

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
          text: `검색 중 오류가 발생했습니다: ${
            error instanceof Error ? error.message : String(error)
          }`,
        },
      ],
      isError: true,
    };
  }
}
