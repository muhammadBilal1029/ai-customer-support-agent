-- Managed by Supabase CLI migration history. Tenant-isolated document metadata and text.
-- Existing demo knowledge_documents/knowledge_chunks are deliberately unchanged.
create table if not exists public.business_knowledge_documents (
 id uuid primary key default gen_random_uuid(),
 organization_id uuid not null references public.organizations(id) on delete cascade,
 filename text not null check (char_length(filename) between 1 and 160),
 content_type text not null default 'text/plain' check (content_type='text/plain'),
 content text not null check (char_length(content) between 1 and 50000),
 status text not null default 'uploaded' check (status in ('uploaded','processing','ready','failed')),
 created_by uuid not null references auth.users(id),
 created_at timestamptz not null default now()
);
create index if not exists business_knowledge_documents_org_idx on public.business_knowledge_documents(organization_id,created_at desc);
alter table public.business_knowledge_documents enable row level security;
grant select,insert,delete on public.business_knowledge_documents to authenticated;
drop policy if exists business_kb_select on public.business_knowledge_documents;
create policy business_kb_select on public.business_knowledge_documents for select to authenticated
 using (exists(select 1 from public.organization_members m where m.organization_id=business_knowledge_documents.organization_id and m.user_id=(select auth.uid())));
drop policy if exists business_kb_insert on public.business_knowledge_documents;
create policy business_kb_insert on public.business_knowledge_documents for insert to authenticated
 with check (created_by=(select auth.uid()) and status='uploaded' and exists(select 1 from public.organization_members m where m.organization_id=business_knowledge_documents.organization_id and m.user_id=(select auth.uid()) and m.role in ('owner','admin')));
drop policy if exists business_kb_delete on public.business_knowledge_documents;
create policy business_kb_delete on public.business_knowledge_documents for delete to authenticated
 using (exists(select 1 from public.organization_members m where m.organization_id=business_knowledge_documents.organization_id and m.user_id=(select auth.uid()) and m.role in ('owner','admin')));
-- These documents are not indexed for RAG yet. Do not connect them to the public demo search.
