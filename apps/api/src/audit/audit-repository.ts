import type { Pool } from "pg";
import type { TenantContext } from "../context/tenant-context.js";

export interface AuditRecord {
  readonly action: string;
  readonly resourceType: string;
  readonly resourceId: string;
  readonly outcome: "success" | "denied" | "failure";
  readonly metadata: Record<string, unknown>;
}

export interface AuditRepository {
  append(context: TenantContext, record: AuditRecord): Promise<void>;
}

export class PostgresAuditRepository implements AuditRepository {
  constructor(private readonly pool: Pool) {}

  async append(context: TenantContext, record: AuditRecord): Promise<void> {
    const client = await this.pool.connect();
    try {
      await client.query("BEGIN");
      await client.query("SELECT set_config('app.organization_id', $1, true)", [context.organizationId]);
      await client.query("SELECT set_config('app.workspace_id', $1, true)", [context.workspaceId]);
      await client.query(
        `INSERT INTO audit_events
         (organization_id, workspace_id, actor_id, action, resource_type, resource_id, outcome, metadata, request_id, correlation_id)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
        [context.organizationId, context.workspaceId, context.userId, record.action,
         record.resourceType, record.resourceId, record.outcome, JSON.stringify(record.metadata),
         context.requestId, context.correlationId]
      );
      await client.query("COMMIT");
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }
}
