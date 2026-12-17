# Multi-tenant foundation — phase 1

## Scope
This migration is additive and does **not** change the existing single-store chat, ingestion or vector-search endpoints. Existing knowledge_documents and knowledge_chunks stay available.

## Apply
Open Supabase SQL Editor and run `supabase/migrations/20261217_multitenant_foundation.sql`. Review the SQL first. Check tables: organizations, organization_members, chatbots, tenant_documents, tenant_chunks.

## Security
- Auth users are members of organizations through organization_members.
- Authenticated users can only read their organizations, memberships, chatbot metadata and document metadata.
- No direct browser write policies and no browser access to tenant_chunks.
- Tenant-scoped vector search is callable by service_role only.
- Never accept organization_id from a public chat request as proof of access. A trusted backend must resolve chatbot identity and verify organization membership/ownership or a signed public chatbot token before invoking the privileged search.
- Do not expose Supabase service-role credentials or ingestion admin token to browsers.
- Provisioning, invites, write APIs and public widget authorization are **not yet implemented**. Do not insert users or tenant data manually until the workflow is designed and tested.

## Next milestones
1. Supabase Auth + secure organization provisioning.
2. Organization-scoped document ingestion and chat endpoints with validated tenant identity.
3. Customer chat widget, branding and controlled public embed tokens.
4. Human handover, notification outbox and n8n.
5. Automated cross-tenant isolation tests and deployment verification.

## Verification query
```sql
SELECT table_name FROM information_schema.tables
WHERE table_schema='public' AND table_name IN
('organizations','organization_members','chatbots','tenant_documents','tenant_chunks')
ORDER BY table_name;
```
