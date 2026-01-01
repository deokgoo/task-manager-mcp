import { z } from "zod";
import { spawn } from "child_process";
import path from "path";
import { fileURLToPath } from 'url';
import { loadPromptFromTemplate, generatePrompt, loadPrompt } from "../../prompts/loader.js";

// Get __dirname equivalent in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Schema definition for statusDashboard tool
export const statusDashboardSchema = z.object({});

export type StatusDashboardInput = z.infer<typeof statusDashboardSchema>;

/**
 * Check the status of the dashboard server
 */
export async function statusDashboard(input: StatusDashboardInput): Promise<{
  content: Array<{ type: "text"; text: string }>;
}> {
  try {
    // Path to the CLI script
    const cliPath = path.join(__dirname, "../../../tools/task-viewer/cli.js");

    return new Promise((resolve, reject) => {
      // Spawn the CLI command with status argument
      const child = spawn("node", [cliPath, "status"], {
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
        const output = stdout.trim();

        // Parse the output to determine if server is running
        const isRunning = output.includes('running') && !output.includes('not running');
        const pid = output.match(/PID:\s*(\d+)/)?.[1];
        const port = output.match(/port\s*(\d+)/i)?.[1] || '9998';
        const host = output.match(/host\s*([\w\d\.:]+)/i)?.[1] || '127.0.0.1';

        if (code === 0) {
          const template = await loadPromptFromTemplate('dashboard/status/success.md');
          const filledTemplate = generatePrompt(template, {
            status: isRunning ? 'running' : 'stopped',
            pid: pid || 'unknown',
            port,
            host,
            url: `http://${host}:${port}`,
            output
          });
          resolve({
            content: [{ type: "text" as const, text: loadPrompt(filledTemplate, "STATUS_DASHBOARD") }]
          });
        } else {
          const errorTemplate = await loadPromptFromTemplate('dashboard/status/error.md');
          const filledErrorTemplate = generatePrompt(errorTemplate, {
            error: stderr.trim() || stdout.trim() || `Process exited with code ${code}`,
            code: code?.toString() || 'unknown'
          });
          resolve({
            content: [{ type: "text" as const, text: loadPrompt(filledErrorTemplate, "STATUS_DASHBOARD") }]
          });
        }
      });

      child.on('error', async (error) => {
        const errorTemplate = await loadPromptFromTemplate('dashboard/status/error.md');
        const filledErrorTemplate = generatePrompt(errorTemplate, {
          error: error.message,
          code: 'spawn_error'
        });
        resolve({
          content: [{ type: "text" as const, text: loadPrompt(filledErrorTemplate, "STATUS_DASHBOARD") }]
        });
      });
    });

  } catch (error) {
    const errorTemplate = await loadPromptFromTemplate('dashboard/status/error.md');
    const filledErrorTemplate = generatePrompt(errorTemplate, {
      error: error instanceof Error ? error.message : String(error),
      code: 'unknown'
    });
    return {
      content: [{ type: "text" as const, text: loadPrompt(filledErrorTemplate, "STATUS_DASHBOARD") }]
    };
  }
}