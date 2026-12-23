import { randomUUID } from "node:crypto";
import type { TenantContext } from "./tenant-context.js";
import { createTenantContext } from "./tenant-context.js";

export function resolveDevelopmentIdentity(env: NodeJS.ProcessEnv = process.env): TenantContext {
  if (env.NODE_ENV === "production") {
    throw new Error("Development identity provider is disabled in production");
  }
  const organizationId = env.DEV_ORGANIZATION_ID;
  const workspaceId = env.DEV_WORKSPACE_ID;
  const userId = env.DEV_USER_ID;
  if (!organizationId || !workspaceId || !userId) {
    throw new Error("DEV_ORGANIZATION_ID, DEV_WORKSPACE_ID and DEV_USER_ID are required");
  }
  return createTenantContext({
    organizationId,
    workspaceId,
    userId,
    requestId: randomUUID(),
    correlationId: randomUUID()
  });
}
