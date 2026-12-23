import { z } from "zod";
import type { ToolDefinition } from "./contracts.js";

const inputSchema = z.object({}).strict();

export const workspaceInfoTool: ToolDefinition<Record<string, never>, {
  organizationId: string;
  workspaceId: string;
  userId: string;
}> = {
  name: "workspace.describe",
  version: "1.0.0",
  description: "Return the authenticated workspace context. Read-only.",
  risk: "low",
  readOnly: true,
  parseInput(value) {
    return inputSchema.parse(value);
  },
  async execute(context) {
    return {
      organizationId: context.tenant.organizationId,
      workspaceId: context.tenant.workspaceId,
      userId: context.tenant.userId
    };
  }
};
