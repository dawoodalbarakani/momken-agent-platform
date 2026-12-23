import { describe, expect, it } from "vitest";
import type { AuditRecord, AuditRepository } from "../src/audit/audit-repository.js";
import { AgentRuntime } from "../src/runtime/agent-runtime.js";
import { ToolRegistry } from "../src/tools/registry.js";
import { workspaceInfoTool } from "../src/tools/workspace-info.tool.js";
import type { TenantContext } from "../src/context/tenant-context.js";

const tenant: TenantContext = {
  organizationId: "00000000-0000-4000-8000-000000000001",
  workspaceId: "00000000-0000-4000-8000-000000000002",
  userId: "00000000-0000-4000-8000-000000000003",
  requestId: "00000000-0000-4000-8000-000000000004",
  correlationId: "00000000-0000-4000-8000-000000000005"
};

class MemoryAuditRepository implements AuditRepository {
  readonly records: AuditRecord[] = [];
  async append(_context: TenantContext, record: AuditRecord): Promise<void> {
    this.records.push(record);
  }
}

describe("AgentRuntime", () => {
  it("executes the registered read-only workspace tool and audits it", async () => {
    const registry = new ToolRegistry();
    registry.register(workspaceInfoTool);
    const audit = new MemoryAuditRepository();
    const runtime = new AgentRuntime(registry, audit);
    const result = await runtime.run(tenant, {
      message: "describe workspace",
      toolName: "workspace.describe",
      toolInput: {}
    });
    expect(result.status).toBe("completed");
    expect(result.tool?.name).toBe("workspace.describe");
    expect(audit.records).toHaveLength(1);
    expect(audit.records[0]?.outcome).toBe("success");
  });

  it("rejects tools that are not explicitly low-risk and read-only", async () => {
    const registry = new ToolRegistry();
    registry.register({
      ...workspaceInfoTool,
      name: "workspace.modify",
      risk: "high",
      readOnly: false
    });
    const audit = new MemoryAuditRepository();
    const runtime = new AgentRuntime(registry, audit);
    await expect(runtime.run(tenant, {
      message: "modify workspace",
      toolName: "workspace.modify",
      toolInput: {}
    })).rejects.toThrow(/Only low-risk read-only tools/);
    expect(audit.records[0]?.outcome).toBe("denied");
  });
});
