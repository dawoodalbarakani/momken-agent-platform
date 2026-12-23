# Phase 5 — First Vertical Slice

## Request path

Client -> Fastify API -> trusted development tenant context -> AgentRuntime -> ToolRegistry -> read-only workspace.describe -> PostgreSQL audit repository.

## Trust boundaries

- Tenant identity is injected by the server-side development identity adapter.
- The client cannot choose organization, workspace, or user identifiers.
- Tool inputs are validated by each registered tool before execution.
- The runtime denies tools that are not both low-risk and read-only.
- Audit writes execute under transaction-local tenant context and are protected by PostgreSQL RLS.

## Deliberate limitations

This slice does not yet provide production authentication, model inference, MCP, approval UI, or a hardened execution worker. The API is a local development foundation only.
