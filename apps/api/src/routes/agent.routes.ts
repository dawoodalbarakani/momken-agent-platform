import type { FastifyInstance } from "fastify";
import { z } from "zod";
import type { AgentRuntime } from "../runtime/agent-runtime.js";
import type { ToolRegistry } from "../tools/registry.js";
import { resolveDevelopmentIdentity } from "../context/development-identity.js";

const turnSchema = z.object({
  message: z.string().min(1).max(20_000),
  toolName: z.string().min(1).max(128).optional(),
  toolInput: z.unknown().optional()
}).strict();

export async function registerAgentRoutes(
  app: FastifyInstance,
  runtime: AgentRuntime,
  tools: ToolRegistry
): Promise<void> {
  app.get("/health", async () => ({ status: "ok", service: "momken-agent-api" }));
  app.get("/api/v1/tools", async () => ({ data: tools.list() }));
  app.post("/api/v1/agent/turns", async (request, reply) => {
    const parsed = turnSchema.safeParse(request.body);
    if (!parsed.success) return reply.code(400).send({ error: "invalid_request", details: parsed.error.flatten() });
    try {
      const tenant = resolveDevelopmentIdentity();
      const result = await runtime.run(tenant, {
        message: parsed.data.message,
        ...(parsed.data.toolName ? { toolName: parsed.data.toolName } : {}),
        ...(parsed.data.toolInput !== undefined ? { toolInput: parsed.data.toolInput } : {})
      });
      return reply.code(200).send({ data: result });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error";
      const status = message.startsWith("Unknown tool:") ? 404 : message.startsWith("Only low-risk") ? 403 : 400;
      return reply.code(status).send({ error: "execution_rejected", message });
    }
  });
}
