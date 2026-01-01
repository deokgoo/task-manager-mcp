import { z } from "zod";
import { spawn } from "child_process";
import path from "path";
import { fileURLToPath } from 'url';
import { loadPromptFromTemplate, generatePrompt, loadPrompt } from "../../prompts/loader.js";

// Get __dirname equivalent in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Schema definition for startDashboard tool
export const startDashboardSchema = z.object({
  port: z.number().optional().default(9998).describe("대시보드 서버 포트 번호 (기본값: 9998)"),
  host: z.string().optional().default("127.0.0.1").describe("대시보드 서버 호스트 (기본값: 127.0.0.1)")
});

export type StartDashboardInput = z.infer<typeof startDashboardSchema>;

/**
 * Start the dashboard server in background
 */
export async function startDashboard(input: StartDashboardInput): Promise<{
  content: Array<{ type: "text"; text: string }>;
}> {
  try {
    const { port = 9998, host = "127.0.0.1" } = input;

    // Path to the CLI script
    const cliPath = path.join(__dirname, "../../../tools/task-viewer/cli.js");

    return new Promise((resolve, reject) => {
      // Spawn the CLI command with start argument
      const child = spawn("node", [cliPath, "start"], {
        env: {
          ...process.env,
          SHRIMP_VIEWER_PORT: port.toString(),
          SHRIMP_VIEWER_HOST: host
        },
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
          const template = await loadPromptFromTemplate('dashboard/start/success.md');
          const filledTemplate = generatePrompt(template, {
            port: port.toString(),
            host,
            url: `http://${host}:${port}`,
            output: stdout.trim()
          });
          resolve({
            content: [{ type: "text" as const, text: loadPrompt(filledTemplate, "START_DASHBOARD") }]
          });
        } else {
          const errorTemplate = await loadPromptFromTemplate('dashboard/start/error.md');
          const filledErrorTemplate = generatePrompt(errorTemplate, {
            port: port.toString(),
            host,
            error: stderr.trim() || stdout.trim() || `Process exited with code ${code}`,
            code: code?.toString() || 'unknown'
          });
          resolve({
            content: [{ type: "text" as const, text: loadPrompt(filledErrorTemplate, "START_DASHBOARD") }]
          });
        }
      });

      child.on('error', async (error) => {
        const errorTemplate = await loadPromptFromTemplate('dashboard/start/error.md');
        const filledErrorTemplate = generatePrompt(errorTemplate, {
          port: port.toString(),
          host,
          error: error.message,
          code: 'spawn_error'
        });
        resolve({
          content: [{ type: "text" as const, text: loadPrompt(filledErrorTemplate, "START_DASHBOARD") }]
        });
      });
    });

  } catch (error) {
    const errorTemplate = await loadPromptFromTemplate('dashboard/start/error.md');
    const filledErrorTemplate = generatePrompt(errorTemplate, {
      port: input.port?.toString() || '9998',
      host: input.host || '127.0.0.1',
      error: error instanceof Error ? error.message : String(error),
      code: 'unknown'
    });
    return {
      content: [{ type: "text" as const, text: loadPrompt(filledErrorTemplate, "START_DASHBOARD") }]
    };
  }
}