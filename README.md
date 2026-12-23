# Momken Agent Platform

Secure, multi-tenant agent runtime and tool execution platform.

## Current milestone

Phase 5 — repository foundation and first vertical slice.

Implemented:
- TypeScript strict pnpm workspace.
- Fastify API shell and health endpoint.
- Trusted development tenant identity provider (disabled in production).
- Namespaced tool registry with schema validation.
- Read-only workspace.describe tool.
- Minimal deterministic Agent Runtime (model provider intentionally not connected).
- PostgreSQL audit repository and append-only audit table with organization/workspace RLS and membership constraints.
- PostgreSQL + Redis development services.
- Unit tests for tenant context and tool registry.

Not yet implemented:
- Production authentication / OIDC.
- Model provider adapters and streaming.
- Durable conversations and turn history.
- MCP Gateway.
- Approval workflow and production sandbox workers.
- Admin UI.

## Requirements

- Node.js 22+
- pnpm 12.14.0+
- Docker Engine + Docker Compose

## Setup

    cp .env.example .env
    pnpm install
    docker compose up -d postgres redis
    pnpm --filter @momken/api dev

The API listens on 127.0.0.1:3000 by default.

## API

- GET /health
- GET /api/v1/tools
- POST /api/v1/agent/turns

Example read-only tool invocation:

    curl -s http://127.0.0.1:3000/api/v1/agent/turns \
      -H 'content-type: application/json' \
      -d '{"message":"Describe my workspace","toolName":"workspace.describe","toolInput":{}}'

Development identity comes from DEV_*_ID environment variables, not request headers. It is deliberately rejected when NODE_ENV=production. Do not expose this development configuration to untrusted networks.

## Checks

    pnpm typecheck
    pnpm test
    pnpm build

## Security boundaries

- Model-generated input is untrusted.
- Only explicitly registered tools are resolvable.
- This milestone allows only low-risk read-only tools.
- Audit records are append-only and tenant-scoped.
- The deterministic runtime is a foundation, not yet an autonomous LLM agent.
