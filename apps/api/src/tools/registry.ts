import type { ToolDefinition } from "./contracts.js";

export class ToolRegistry {
  private readonly tools = new Map<string, ToolDefinition<unknown, unknown>>();

  register<TInput, TOutput>(tool: ToolDefinition<TInput, TOutput>): void {
    if (this.tools.has(tool.name)) throw new Error(`Tool already registered: ${tool.name}`);
    if (!tool.name.includes(".")) throw new Error("Tool names must be namespaced");
    this.tools.set(tool.name, tool as ToolDefinition<unknown, unknown>);
  }

  resolve(name: string): ToolDefinition<unknown, unknown> {
    const tool = this.tools.get(name);
    if (!tool) throw new Error(`Unknown tool: ${name}`);
    return tool;
  }

  list(): readonly Pick<ToolDefinition, "name" | "version" | "description" | "risk" | "readOnly">[] {
    return [...this.tools.values()].map(({ name, version, description, risk, readOnly }) => ({
      name, version, description, risk, readOnly
    }));
  }
}
