import type { TenantContext } from "../context/tenant-context.js";

export interface ToolContext {
  readonly tenant: TenantContext;
  readonly signal: AbortSignal;
}

export interface ToolDefinition<TInput = unknown, TOutput = unknown> {
  readonly name: string;
  readonly version: string;
  readonly description: string;
  readonly risk: "low" | "medium" | "high" | "critical";
  readonly readOnly: boolean;
  readonly parseInput: (value: unknown) => TInput;
  readonly execute: (context: ToolContext, input: TInput) => Promise<TOutput>;
}

export interface ToolInvocation {
  readonly toolName: string;
  readonly input: unknown;
  readonly idempotencyKey: string;
}
