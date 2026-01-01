import { z } from "zod";
import { spawn } from "child_process";
import path from "path";
import { fileURLToPath } from 'url';
import { loadPromptFromTemplate, generatePrompt, loadPrompt } from "../../prompts/loader.js";

// Get __dirname equivalent in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Schema definition for addDashboardProject tool
export const addDashboardProjectSchema = z.object({
  name: z.string().describe("프로젝트 이름"),
  filePath: z.string().optional().describe("작업 파일 경로 (선택사항)"),
  projectRoot: z.string().optional().describe("프로젝트 루트 디렉토리 (선택사항)")
});

export type AddDashboardProjectInput = z.infer<typeof addDashboardProjectSchema>;

/**
 * Add a new project to the dashboard
 */
export async function addDashboardProject(input: AddDashboardProjectInput): Promise<{
  content: Array<{ type: "text"; text: string }>;
}> {
  try {
    const { name, filePath, projectRoot } = input;

    // Prepare the project data
    const projectData = {
      name,
      taskFile: "[]", // Empty tasks array initially
      filePath: filePath || `${name.toLowerCase().replace(/\s+/g, '-')}-tasks.json`,
      projectRoot: projectRoot || null
    };

    return new Promise((resolve, reject) => {
      // Use curl to POST to the dashboard API
      const child = spawn("curl", [
        "-s",
        "-X", "POST",
        "-H", "Content-Type: application/json",
        "-d", JSON.stringify(projectData),
        "http://127.0.0.1:9998/api/add-project"
      ], {
        env: process.env,
        stdio: 'pipe'
      });

      let stdout = '';
      let stderr = '';

      child.stdout?.on('data', (data) => {
        stdout += data.toString();
      });

      child.stderr?.on('data', (data) => {
        stderr += data.toString();
      });

      child.on('close', async (code) => {
        if (code === 0 && stdout.includes('success')) {
          const template = await loadPromptFromTemplate('dashboard/addProject/success.md');
          const filledTemplate = generatePrompt(template, {
            projectName: name,
            filePath: projectData.filePath,
            projectRoot: projectRoot || '설정되지 않음',
            output: stdout.trim()
          });
          resolve({
            content: [{ type: "text" as const, text: loadPrompt(filledTemplate, "ADD_DASHBOARD_PROJECT") }]
          });
        } else {
          const errorTemplate = await loadPromptFromTemplate('dashboard/addProject/error.md');
          const filledErrorTemplate = generatePrompt(errorTemplate, {
            projectName: name,
            error: stderr.trim() || stdout.trim() || `Process exited with code ${code}`,
            code: code?.toString() || 'unknown'
          });
          resolve({
            content: [{ type: "text" as const, text: loadPrompt(filledErrorTemplate, "ADD_DASHBOARD_PROJECT") }]
          });
        }
      });

      child.on('error', async (error) => {
        const errorTemplate = await loadPromptFromTemplate('dashboard/addProject/error.md');
        const filledErrorTemplate = generatePrompt(errorTemplate, {
          projectName: name,
          error: error.message,
          code: 'spawn_error'
        });
        resolve({
          content: [{ type: "text" as const, text: loadPrompt(filledErrorTemplate, "ADD_DASHBOARD_PROJECT") }]
        });
      });
    });

  } catch (error) {
    const errorTemplate = await loadPromptFromTemplate('dashboard/addProject/error.md');
    const filledErrorTemplate = generatePrompt(errorTemplate, {
      projectName: input.name || 'Unknown',
      error: error instanceof Error ? error.message : String(error),
      code: 'unknown'
    });
    return {
      content: [{ type: "text" as const, text: loadPrompt(filledErrorTemplate, "ADD_DASHBOARD_PROJECT") }]
    };
  }
}