import { describe, expect, it } from "vitest";
import { ToolRegistry } from "../src/tools/registry.js";
import { workspaceInfoTool } from "../src/tools/workspace-info.tool.js";
describe("ToolRegistry", () => {
  it("registers and resolves namespaced tools", () => {
    const registry = new ToolRegistry();
    registry.register(workspaceInfoTool);
    expect(registry.resolve("workspace.describe").version).toBe("1.0.0");
    expect(registry.list()).toHaveLength(1);
  });
  it("rejects duplicate registrations", () => {
    const registry = new ToolRegistry();
    registry.register(workspaceInfoTool);
    expect(() => registry.register(workspaceInfoTool)).toThrow(/already registered/);
  });
  it("rejects un-namespaced tool names", () => {
    const registry = new ToolRegistry();
    expect(() => registry.register({ ...workspaceInfoTool, name: "describe" })).toThrow(/namespaced/);
  });
});
