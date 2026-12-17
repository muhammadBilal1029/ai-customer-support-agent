-- Map indexed tenant documents back to their editable knowledge sources.
alter table public.tenant_documents add column if not exists source_type text;
alter table public.tenant_documents add column if not exists source_id uuid;
create unique index if not exists tenant_documents_source_unique on public.tenant_documents(organization_id,source_type,source_id) where source_id is not null;
