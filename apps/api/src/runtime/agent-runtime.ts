import { randomUUID } from "node:crypto";
import type { AuditRepository } from "../audit/audit-repository.js";
import type { TenantContext } from "../context/tenant-context.js";
import type { ToolContext } from "../tools/contracts.js";
import { ToolRegistry } from "../tools/registry.js";

export interface TurnInput {
  readonly message: string;
  readonly toolName?: string;
  readonly toolInput?: unknown;
}

export interface TurnOutput {
  readonly turnId: string;
  readonly status: "completed";
  readonly response: string;
  readonly tool?: { name: string; output: unknown };
}

export class AgentRuntime {
  constructor(
    private readonly tools: ToolRegistry,
    private readonly audit: AuditRepository
  ) {}

  async run(context: TenantContext, input: TurnInput): Promise<TurnOutput> {
    const turnId = randomUUID();
    if (!input.toolName) {
      return { turnId, status: "completed", response: "Momken Agent Runtime is ready. No model provider is configured yet." };
    }

    const tool = this.tools.resolve(input.toolName);
    if (!tool.readOnly || tool.risk !== "low") {
      await this.audit.append(context, {
        action: "tool.execute",
        resourceType: "tool",
        resourceId: tool.name,
        outcome: "denied",
        metadata: { reason: "phase_one_read_only_policy", turnId }
      });
      throw new Error("Only low-risk read-only tools are enabled in this phase");
    }

    const parsed = tool.parseInput(input.toolInput ?? {});
    const toolContext: ToolContext = { tenant: context, signal: AbortSignal.timeout(10_000) };
    const output = await tool.execute(toolContext, parsed);
    await this.audit.append(context, {
      action: "tool.execute",
      resourceType: "tool",
      resourceId: tool.name,
      outcome: "success",
      metadata: { version: tool.version, turnId }
    });
    return {
      turnId,
      status: "completed",
      response: "Read-only tool executed successfully.",
      tool: { name: tool.name, output }
    };
  }
}
