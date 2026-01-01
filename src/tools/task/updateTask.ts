import { z } from "zod";
import { UUID_V4_REGEX } from "../../utils/regex.js";
import {
  getTaskById,
  updateTaskContent as modelUpdateTaskContent,
} from "../../models/taskModel.js";
import { RelatedFileType } from "../../types/index.js";
import { UPDATE_MESSAGES } from "../../messages/index.js";

// 작업 내용 업데이트 도구 - 단순화됨
// Update task content tool - simplified
export const updateTaskContentSchema = z.object({
  taskId: z
    .string()
    .regex(UUID_V4_REGEX, {
      message: "작업ID 형식이 잘못되었습니다. 유효한 UUID v4 형식을 제공해 주세요.",
    })
    .describe("업데이트할 작업의 고유 식별자, 시스템에 존재하고 완료되지 않은 작업ID여야 합니다"),
  name: z.string().optional().describe("작업의 새 이름 (선택사항)"),
  description: z.string().optional().describe("작업의 새 설명 내용 (선택사항)"),
  notes: z.string().optional().describe("작업의 새 추가 설명 (선택사항)"),
  dependencies: z
    .array(z.string())
    .optional()
    .describe("작업의 새 의존성 관계 (선택사항)"),
  relatedFiles: z
    .array(
      z.object({
        path: z
          .string()
          .min(1, { message: "파일 경로가 비어있습니다." })
          .describe("파일 경로, 프로젝트 루트 기준 상대 경로 또는 절대 경로"),
        type: z
          .nativeEnum(RelatedFileType)
          .describe("파일과 작업의 관계 타입"),
        description: z
          .string()
          .optional()
          .describe("파일의 보충 설명 (선택사항)"),
        lineStart: z
          .number()
          .int()
          .positive()
          .optional()
          .describe("관련 코드 블록의 시작 행 (선택사항)"),
        lineEnd: z
          .number()
          .int()
          .positive()
          .optional()
          .describe("관련 코드 블록의 끝 행 (선택사항)"),
      })
    )
    .optional()
    .describe("작업과 관련된 파일 목록 (선택사항)"),
  agent: z.string().optional().describe("작업 담당자 (선택사항)")
});

export async function updateTaskContent({
  taskId,
  name,
  description,
  notes,
  relatedFiles,
  dependencies,
  agent,
}: z.infer<typeof updateTaskContentSchema>) {
  // 파일 검증
  if (relatedFiles) {
    for (const file of relatedFiles) {
      if ((file.lineStart && !file.lineEnd) || (!file.lineStart && file.lineEnd)) {
        return {
          content: [
            {
              type: "text" as const,
              text: "파일 행 범위가 잘못되었습니다. lineStart와 lineEnd는 함께 제공되어야 합니다.",
            },
          ],
          isError: true,
        };
      }
    }
  }

  // 업데이트할 내용이 있는지 확인
  const hasUpdates = !!(name || description || notes || relatedFiles || dependencies || agent);
  if (!hasUpdates) {
    return {
      content: [
        {
          type: "text" as const,
          text: UPDATE_MESSAGES.emptyUpdate,
        },
      ],
    };
  }

  // 작업이 존재하는지 확인
  const task = await getTaskById(taskId);
  if (!task) {
    return {
      content: [
        {
          type: "text" as const,
          text: UPDATE_MESSAGES.notFound,
        },
      ],
      isError: true,
    };
  }

  // 모델 업데이트 실행
  const result = await modelUpdateTaskContent(taskId, {
    name,
    description,
    notes,
    relatedFiles,
    dependencies,
    agent,
  });

  if (result.success) {
    return {
      content: [
        {
          type: "text" as const,
          text: UPDATE_MESSAGES.success,
        },
      ],
    };
  } else {
    return {
      content: [
        {
          type: "text" as const,
          text: result.message || UPDATE_MESSAGES.validation,
        },
      ],
      isError: true,
    };
  }
}