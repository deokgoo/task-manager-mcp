import { z } from "zod";
import { spawn } from "child_process";
import path from "path";
import { fileURLToPath } from 'url';
import { loadPromptFromTemplate, generatePrompt, loadPrompt } from "../../prompts/loader.js";

// Get __dirname equivalent in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Schema definition for listDashboardProjects tool
export const listDashboardProjectsSchema = z.object({});

export type ListDashboardProjectsInput = z.infer<typeof listDashboardProjectsSchema>;

/**
 * List all projects in the dashboard
 */
export async function listDashboardProjects(input: ListDashboardProjectsInput): Promise<{
  content: Array<{ type: "text"; text: string }>;
}> {
  try {
    return new Promise((resolve, reject) => {
      // Use curl to call the dashboard API
      const child = spawn("curl", ["-s", "http://127.0.0.1:9998/api/agents"], {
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
        if (code === 0) {
          try {
            const projects = JSON.parse(stdout);
            const template = await loadPromptFromTemplate('dashboard/listProjects/success.md');
            const filledTemplate = generatePrompt(template, {
              projectCount: projects.length,
              projects: JSON.stringify(projects, null, 2),
              output: stdout
            });
            resolve({
              content: [{ type: "text" as const, text: loadPrompt(filledTemplate, "LIST_DASHBOARD_PROJECTS") }]
            });
          } catch (parseError) {
            const errorTemplate = await loadPromptFromTemplate('dashboard/listProjects/error.md');
            const filledErrorTemplate = generatePrompt(errorTemplate, {
              error: `JSON 파싱 오류: ${parseError instanceof Error ? parseError.message : String(parseError)}`,
              code: 'parse_error'
            });
            resolve({
              content: [{ type: "text" as const, text: loadPrompt(filledErrorTemplate, "LIST_DASHBOARD_PROJECTS") }]
            });
          }
        } else {
          const errorTemplate = await loadPromptFromTemplate('dashboard/listProjects/error.md');
          const filledErrorTemplate = generatePrompt(errorTemplate, {
            error: stderr.trim() || stdout.trim() || `Process exited with code ${code}`,
            code: code?.toString() || 'unknown'
          });
          resolve({
            content: [{ type: "text" as const, text: loadPrompt(filledErrorTemplate, "LIST_DASHBOARD_PROJECTS") }]
          });
        }
      });

      child.on('error', async (error) => {
        const errorTemplate = await loadPromptFromTemplate('dashboard/listProjects/error.md');
        const filledErrorTemplate = generatePrompt(errorTemplate, {
          error: error.message,
          code: 'spawn_error'
        });
        resolve({
          content: [{ type: "text" as const, text: loadPrompt(filledErrorTemplate, "LIST_DASHBOARD_PROJECTS") }]
        });
      });
    });

  } catch (error) {
    const errorTemplate = await loadPromptFromTemplate('dashboard/listProjects/error.md');
    const filledErrorTemplate = generatePrompt(errorTemplate, {
      error: error instanceof Error ? error.message : String(error),
      code: 'unknown'
    });
    return {
      content: [{ type: "text" as const, text: loadPrompt(filledErrorTemplate, "LIST_DASHBOARD_PROJECTS") }]
    };
  }
}