/**
 * 프롬프트 로더
 * 환경 변수를 통한 커스텀 프롬프트 로딩 기능 제공
 */

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { getDataDir } from "../utils/paths.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function processEnvString(input: string | undefined): string {
  if (!input) return "";

  return input
    .replace(/\\n/g, "\n")
    .replace(/\\t/g, "\t")
    .replace(/\\r/g, "\r");
}

/**
 * 프롬프트 로드 (환경 변수 커스터마이징 지원)
 * @param basePrompt 기본 프롬프트 내용
 * @param promptKey 프롬프트 키 이름 (환경 변수명 생성에 사용)
 * @returns 최종 프롬프트 내용
 */
export function loadPrompt(basePrompt: string, promptKey: string): string {
  // 대문자로 변환하여 환경 변수의 일부로 사용
  const envKey = promptKey.toUpperCase();

  // 대체 모드 환경 변수 확인
  const overrideEnvVar = `MCP_PROMPT_${envKey}`;
  if (process.env[overrideEnvVar]) {
    // 환경 변수로 원본 프롬프트 완전 대체
    return processEnvString(process.env[overrideEnvVar]);
  }

  // 추가 모드 환경 변수 확인
  const appendEnvVar = `MCP_PROMPT_${envKey}_APPEND`;
  if (process.env[appendEnvVar]) {
    // 환경 변수 내용을 원본 프롬프트 뒤에 추가
    return `${basePrompt}\n\n${processEnvString(process.env[appendEnvVar])}`;
  }

  // 커스터마이징 없으면 원본 프롬프트 사용
  return basePrompt;
}

/**
 * 동적 매개변수를 포함한 프롬프트 생성
 * @param promptTemplate 프롬프트 템플릿
 * @param params 동적 매개변수
 * @returns 매개변수가 채워진 프롬프트
 */
export function generatePrompt(
  promptTemplate: string,
  params: Record<string, any> = {}
): string {
  // 간단한 템플릿 치환: {paramName}을 해당 매개변수 값으로 대체
  let result = promptTemplate;

  Object.entries(params).forEach(([key, value]) => {
    // undefined 또는 null이면 빈 문자열로 대체
    const replacementValue =
      value !== undefined && value !== null ? String(value) : "";

    // 정규식으로 모든 일치하는 플레이스홀더 대체
    const placeholder = new RegExp(`\\{${key}\\}`, "g");
    result = result.replace(placeholder, replacementValue);
  });

  return result;
}

/**
 * 템플릿에서 프롬프트 로드
 * @param templatePath 템플릿 세트 루트 디렉토리 기준 상대 경로 (예: 'planTask/index.md')
 * @returns 템플릿 내용
 * @throws 템플릿 파일을 찾을 수 없으면 에러
 */
export async function loadPromptFromTemplate(
  templatePath: string
): Promise<string> {
  // 기본값: 한국어 템플릿
  const templateSetName = process.env.TEMPLATES_USE || "ko";
  const dataDir = await getDataDir();
  const builtInTemplatesBaseDir = __dirname;

  let finalPath = "";
  const checkedPaths: string[] = []; // 상세 에러 보고용

  // 1. DATA_DIR 내 커스텀 경로 확인
  const customFilePath = path.resolve(dataDir, templateSetName, templatePath);
  checkedPaths.push(`커스텀: ${customFilePath}`);
  if (fs.existsSync(customFilePath)) {
    finalPath = customFilePath;
  }

  // 2. 커스텀 경로에 없으면 내장 템플릿 디렉토리 확인
  if (!finalPath) {
    const specificBuiltInFilePath = path.join(
      builtInTemplatesBaseDir,
      `templates_${templateSetName}`,
      templatePath
    );
    checkedPaths.push(`내장 템플릿: ${specificBuiltInFilePath}`);
    if (fs.existsSync(specificBuiltInFilePath)) {
      finalPath = specificBuiltInFilePath;
    }
  }

  // 3. 지정된 템플릿이 없고 'ko'가 아니면 한국어로 폴백
  if (!finalPath && templateSetName !== "ko") {
    const defaultBuiltInFilePath = path.join(
      builtInTemplatesBaseDir,
      "templates_ko",
      templatePath
    );
    checkedPaths.push(`기본 폴백 ('ko'): ${defaultBuiltInFilePath}`);
    if (fs.existsSync(defaultBuiltInFilePath)) {
      finalPath = defaultBuiltInFilePath;
    }
  }

  // 4. 모든 경로에서 찾을 수 없으면 에러
  if (!finalPath) {
    throw new Error(
      `템플릿 파일을 찾을 수 없음: '${templatePath}' (템플릿 세트: '${templateSetName}'). 확인한 경로:\n - ${checkedPaths.join(
        "\n - "
      )}`
    );
  }

  // 5. 찾은 파일 읽기
  return fs.readFileSync(finalPath, "utf-8");
}
