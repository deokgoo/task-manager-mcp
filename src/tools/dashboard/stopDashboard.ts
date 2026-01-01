import { z } from "zod";
import { spawn } from "child_process";
import path from "path";
import { fileURLToPath } from 'url';
import { loadPromptFromTemplate, generatePrompt, loadPrompt } from "../../prompts/loader.js";

// Get __dirname equivalent in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Schema definition for stopDashboard tool
export const stopDashboardSchema = z.object({});

export type StopDashboardInput = z.infer<typeof stopDashboardSchema>;

/**
 * Stop the dashboard server
 */
export async function stopDashboard(input: StopDashboardInput): Promise<{
  content: Array<{ type: "text"; text: string }>;
}> {
  try {
    // Path to the CLI script
    const cliPath = path.join(__dirname, "../../../tools/task-viewer/cli.js");

    return new Promise((resolve, reject) => {
      // Spawn the CLI command with stop argument
      const child = spawn("node", [cliPath, "stop"], {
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
          const template = await loadPromptFromTemplate('dashboard/stop/success.md');
          const filledTemplate = generatePrompt(template, {
            output: stdout.trim()
          });
          resolve({
            content: [{ type: "text" as const, text: loadPrompt(filledTemplate, "STOP_DASHBOARD") }]
          });
        } else {
          const errorTemplate = await loadPromptFromTemplate('dashboard/stop/error.md');
          const filledErrorTemplate = generatePrompt(errorTemplate, {
            error: stderr.trim() || stdout.trim() || `Process exited with code ${code}`,
            code: code?.toString() || 'unknown'
          });
          resolve({
            content: [{ type: "text" as const, text: loadPrompt(filledErrorTemplate, "STOP_DASHBOARD") }]
          });
        }
      });

      child.on('error', async (error) => {
        const errorTemplate = await loadPromptFromTemplate('dashboard/stop/error.md');
        const filledErrorTemplate = generatePrompt(errorTemplate, {
          error: error.message,
          code: 'spawn_error'
        });
        resolve({
          content: [{ type: "text" as const, text: loadPrompt(filledErrorTemplate, "STOP_DASHBOARD") }]
        });
      });
    });

  } catch (error) {
    const errorTemplate = await loadPromptFromTemplate('dashboard/stop/error.md');
    const filledErrorTemplate = generatePrompt(errorTemplate, {
      error: error instanceof Error ? error.message : String(error),
      code: 'unknown'
    });
    return {
      content: [{ type: "text" as const, text: loadPrompt(filledErrorTemplate, "STOP_DASHBOARD") }]
    };
  }
}