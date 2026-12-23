import { describe, expect, it } from "vitest";
import { createTenantContext } from "../src/context/tenant-context.js";
import { resolveDevelopmentIdentity } from "../src/context/development-identity.js";
const ids = {
  organizationId: "00000000-0000-4000-8000-000000000001",
  workspaceId: "00000000-0000-4000-8000-000000000002",
  userId: "00000000-0000-4000-8000-000000000003"
};
describe("tenant context", () => {
  it("validates and freezes trusted tenant context", () => {
    const context = createTenantContext({ ...ids, requestId: "req-1", correlationId: "corr-1" });
    expect(Object.isFrozen(context)).toBe(true);
    expect(context.organizationId).toBe(ids.organizationId);
  });
  it("rejects invalid tenant identifiers", () => {
    expect(() => createTenantContext({ ...ids, workspaceId: "not-a-uuid", requestId: "r", correlationId: "c" })).toThrow();
  });
  it("disables development identity in production", () => {
    expect(() => resolveDevelopmentIdentity({ ...ids, NODE_ENV: "production" })).toThrow(/disabled in production/);
  });
});
