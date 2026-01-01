import "dotenv/config";
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { zodToJsonSchema } from "zod-to-json-schema";
import { TOOL_DESCRIPTIONS } from "./messages/index.js";
import {
  CallToolRequest,
  CallToolRequestSchema,
  ListToolsRequestSchema,
  InitializedNotificationSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { setGlobalServer } from "./utils/paths.js";
import { createWebServer } from "./web/webServer.js";

// 導入所有工具函數和 schema - 단순화된 Trello 스타일 도구들
// Import all tool functions and schemas - simplified Trello-style tools
import {
  // 핵심 작업 관리 도구들
  // Core task management tools
  listTasksSchema,
  listTasks,
  executeTask,
  executeTaskSchema,
  deleteTask,
  deleteTaskSchema,
  clearAllTasks,
  clearAllTasksSchema,
  updateTaskContent,
  updateTaskContentSchema,
  queryTask,
  queryTaskSchema,
  getTaskDetail,
  getTaskDetailSchema,
  // 대시보드 관리 도구들
  // Dashboard management tools
  startDashboard,
  startDashboardSchema,
  stopDashboard,
  stopDashboardSchema,
  statusDashboard,
  statusDashboardSchema,
  listDashboardProjects,
  listDashboardProjectsSchema,
  addDashboardProject,
  addDashboardProjectSchema,
  createTasksInProject,
  createTasksInProjectSchema,
} from "./tools/index.js";

async function main() {
  try {
    const ENABLE_GUI = process.env.ENABLE_GUI === "true";
    let webServerInstance: Awaited<ReturnType<typeof createWebServer>> | null =
      null;

    // Create MCP server
    const server = new Server(
      {
        name: "Task Master",
        version: "2.0.0",
      },
      {
        capabilities: {
          tools: {},
          logging: {},
        },
      }
    );

    // Set global server instance
    setGlobalServer(server);

    // Listen for initialized notification to start web server
    if (ENABLE_GUI) {
      server.setNotificationHandler(InitializedNotificationSchema, async () => {
        try {
          webServerInstance = await createWebServer();
          await webServerInstance.startServer();
        } catch (error) {}
      });
    }

    server.setRequestHandler(ListToolsRequestSchema, async () => {
      return {
        tools: [
          // 핵심 작업 관리 도구들 - Core task management tools
          {
            name: "list_tasks",
            description: TOOL_DESCRIPTIONS.listTasks,
            inputSchema: zodToJsonSchema(listTasksSchema),
          },
          {
            name: "execute_task",
            description: TOOL_DESCRIPTIONS.executeTask,
            inputSchema: zodToJsonSchema(executeTaskSchema),
          },
          {
            name: "delete_task",
            description: TOOL_DESCRIPTIONS.deleteTask,
            inputSchema: zodToJsonSchema(deleteTaskSchema),
          },
          {
            name: "clear_all_tasks",
            description: TOOL_DESCRIPTIONS.clearAllTasks,
            inputSchema: zodToJsonSchema(clearAllTasksSchema),
          },
          {
            name: "update_task",
            description: TOOL_DESCRIPTIONS.updateTask,
            inputSchema: zodToJsonSchema(updateTaskContentSchema),
          },
          {
            name: "query_task",
            description: TOOL_DESCRIPTIONS.queryTask,
            inputSchema: zodToJsonSchema(queryTaskSchema),
          },
          {
            name: "get_task_detail",
            description: TOOL_DESCRIPTIONS.getTaskDetail,
            inputSchema: zodToJsonSchema(getTaskDetailSchema),
          },
          // 대시보드 관리 도구들 - Dashboard management tools
          {
            name: "start_dashboard",
            description: TOOL_DESCRIPTIONS.startDashboard,
            inputSchema: zodToJsonSchema(startDashboardSchema),
          },
          {
            name: "stop_dashboard",
            description: TOOL_DESCRIPTIONS.stopDashboard,
            inputSchema: zodToJsonSchema(stopDashboardSchema),
          },
          {
            name: "status_dashboard",
            description: TOOL_DESCRIPTIONS.statusDashboard,
            inputSchema: zodToJsonSchema(statusDashboardSchema),
          },
          {
            name: "list_dashboard_projects",
            description: TOOL_DESCRIPTIONS.listDashboardProjects,
            inputSchema: zodToJsonSchema(listDashboardProjectsSchema),
          },
          {
            name: "add_dashboard_project",
            description: TOOL_DESCRIPTIONS.addDashboardProject,
            inputSchema: zodToJsonSchema(addDashboardProjectSchema),
          },
          {
            name: "create_tasks_in_project",
            description: TOOL_DESCRIPTIONS.createTasksInProject,
            inputSchema: zodToJsonSchema(createTasksInProjectSchema),
          },
        ],
      };
    });

    server.setRequestHandler(
      CallToolRequestSchema,
      async (request: CallToolRequest) => {
        try {
          if (!request.params.arguments) {
            throw new Error("No arguments provided");
          }

          let parsedArgs;
          switch (request.params.name) {
            // 핵심 작업 관리 도구 핸들러들 - Core task management tool handlers
            case "list_tasks":
              parsedArgs = await listTasksSchema.safeParseAsync(
                request.params.arguments
              );
              if (!parsedArgs.success) {
                throw new Error(
                  `Invalid arguments for tool ${request.params.name}: ${parsedArgs.error.message}`
                );
              }
              return await listTasks(parsedArgs.data);
            case "execute_task":
              parsedArgs = await executeTaskSchema.safeParseAsync(
                request.params.arguments
              );
              if (!parsedArgs.success) {
                throw new Error(
                  `Invalid arguments for tool ${request.params.name}: ${parsedArgs.error.message}`
                );
              }
              return await executeTask(parsedArgs.data);
            case "delete_task":
              parsedArgs = await deleteTaskSchema.safeParseAsync(
                request.params.arguments
              );
              if (!parsedArgs.success) {
                throw new Error(
                  `Invalid arguments for tool ${request.params.name}: ${parsedArgs.error.message}`
                );
              }
              return await deleteTask(parsedArgs.data);
            case "clear_all_tasks":
              parsedArgs = await clearAllTasksSchema.safeParseAsync(
                request.params.arguments
              );
              if (!parsedArgs.success) {
                throw new Error(
                  `Invalid arguments for tool ${request.params.name}: ${parsedArgs.error.message}`
                );
              }
              return await clearAllTasks(parsedArgs.data);
            case "update_task":
              parsedArgs = await updateTaskContentSchema.safeParseAsync(
                request.params.arguments
              );
              if (!parsedArgs.success) {
                throw new Error(
                  `Invalid arguments for tool ${request.params.name}: ${parsedArgs.error.message}`
                );
              }
              return await updateTaskContent(parsedArgs.data);
            case "query_task":
              parsedArgs = await queryTaskSchema.safeParseAsync(
                request.params.arguments
              );
              if (!parsedArgs.success) {
                throw new Error(
                  `Invalid arguments for tool ${request.params.name}: ${parsedArgs.error.message}`
                );
              }
              return await queryTask(parsedArgs.data);
            case "get_task_detail":
              parsedArgs = await getTaskDetailSchema.safeParseAsync(
                request.params.arguments
              );
              if (!parsedArgs.success) {
                throw new Error(
                  `Invalid arguments for tool ${request.params.name}: ${parsedArgs.error.message}`
                );
              }
              return await getTaskDetail(parsedArgs.data);
            // 대시보드 관리 도구 핸들러들 - Dashboard management tool handlers
            case "start_dashboard":
              parsedArgs = await startDashboardSchema.safeParseAsync(
                request.params.arguments
              );
              if (!parsedArgs.success) {
                throw new Error(
                  `Invalid arguments for tool ${request.params.name}: ${parsedArgs.error.message}`
                );
              }
              return await startDashboard(parsedArgs.data);
            case "stop_dashboard":
              parsedArgs = await stopDashboardSchema.safeParseAsync(
                request.params.arguments
              );
              if (!parsedArgs.success) {
                throw new Error(
                  `Invalid arguments for tool ${request.params.name}: ${parsedArgs.error.message}`
                );
              }
              return await stopDashboard(parsedArgs.data);
            case "status_dashboard":
              parsedArgs = await statusDashboardSchema.safeParseAsync(
                request.params.arguments
              );
              if (!parsedArgs.success) {
                throw new Error(
                  `Invalid arguments for tool ${request.params.name}: ${parsedArgs.error.message}`
                );
              }
              return await statusDashboard(parsedArgs.data);
            case "list_dashboard_projects":
              parsedArgs = await listDashboardProjectsSchema.safeParseAsync(
                request.params.arguments
              );
              if (!parsedArgs.success) {
                throw new Error(
                  `Invalid arguments for tool ${request.params.name}: ${parsedArgs.error.message}`
                );
              }
              return await listDashboardProjects(parsedArgs.data);
            case "add_dashboard_project":
              parsedArgs = await addDashboardProjectSchema.safeParseAsync(
                request.params.arguments
              );
              if (!parsedArgs.success) {
                throw new Error(
                  `Invalid arguments for tool ${request.params.name}: ${parsedArgs.error.message}`
                );
              }
              return await addDashboardProject(parsedArgs.data);
            case "create_tasks_in_project":
              parsedArgs = await createTasksInProjectSchema.safeParseAsync(
                request.params.arguments
              );
              if (!parsedArgs.success) {
                throw new Error(
                  `Invalid arguments for tool ${request.params.name}: ${parsedArgs.error.message}`
                );
              }
              return await createTasksInProject(parsedArgs.data);
            default:
              throw new Error(`Tool ${request.params.name} does not exist`);
          }
        } catch (error) {
          const errorMsg =
            error instanceof Error ? error.message : String(error);
          return {
            content: [
              {
                type: "text",
                text: `Error occurred: ${errorMsg} \n Please try correcting the error and calling the tool again`,
              },
            ],
          };
        }
      }
    );

    // 建立連接
    // Establish connection
    const transport = new StdioServerTransport();
    await server.connect(transport);
  } catch (error) {
    process.exit(1);
  }
}

main().catch(console.error);
