import Fastify from "fastify";
import { Pool } from "pg";
import { PostgresAuditRepository } from "./audit/audit-repository.js";
import { AgentRuntime } from "./runtime/agent-runtime.js";
import { registerAgentRoutes } from "./routes/agent.routes.js";
import { ToolRegistry } from "./tools/registry.js";
import { workspaceInfoTool } from "./tools/workspace-info.tool.js";

export async function buildApp() {
  const app = Fastify({ logger: true, requestIdHeader: "x-request-id" });
  const pool = new Pool(process.env.DATABASE_URL ? { connectionString: process.env.DATABASE_URL } : {});
  const tools = new ToolRegistry();
  tools.register(workspaceInfoTool);
  const runtime = new AgentRuntime(tools, new PostgresAuditRepository(pool));

  app.addHook("onClose", async () => pool.end());
  await registerAgentRoutes(app, runtime, tools);
  return app;
}
