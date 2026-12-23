export interface TenantContext {
  readonly organizationId: string;
  readonly workspaceId: string;
  readonly userId: string;
  readonly requestId: string;
  readonly correlationId: string;
}

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function createTenantContext(input: TenantContext): TenantContext {
  for (const [key, value] of Object.entries(input)) {
    if (typeof value !== "string" || value.length === 0) {
      throw new Error(`Invalid tenant context field: ${key}`);
    }
  }
  for (const key of ["organizationId", "workspaceId", "userId"] as const) {
    if (!UUID_PATTERN.test(input[key])) throw new Error(`Invalid UUID: ${key}`);
  }
  return Object.freeze({ ...input });
}
