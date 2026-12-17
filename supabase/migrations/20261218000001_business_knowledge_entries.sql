-- Structured knowledge for businesses without files. No embeddings are generated yet.
create table if not exists public.business_knowledge_entries (
 id uuid primary key default gen_random_uuid(),
 organization_id uuid not null references public.organizations(id) on delete cascade,
 kind text not null check (kind in ('faq','business_info')),
 title text not null check (char_length(trim(title)) between 2 and 180),
 content text not null check (char_length(trim(content)) between 1 and 5000),
 created_by uuid not null references auth.users(id),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create index if not exists business_knowledge_entries_org_idx on public.business_knowledge_entries(organization_id,kind,created_at desc);
alter table public.business_knowledge_entries enable row level security;
grant select,insert,update,delete on public.business_knowledge_entries to authenticated;
drop policy if exists business_entries_read on public.business_knowledge_entries;
create policy business_entries_read on public.business_knowledge_entries for select to authenticated
 using (public.is_organization_member(organization_id));
drop policy if exists business_entries_insert on public.business_knowledge_entries;
create policy business_entries_insert on public.business_knowledge_entries for insert to authenticated
 with check (created_by=(select auth.uid()) and exists(select 1 from public.organization_members m where m.organization_id=business_knowledge_entries.organization_id and m.user_id=(select auth.uid()) and m.role in ('owner','admin')));
drop policy if exists business_entries_update on public.business_knowledge_entries;
create policy business_entries_update on public.business_knowledge_entries for update to authenticated
 using (exists(select 1 from public.organization_members m where m.organization_id=business_knowledge_entries.organization_id and m.user_id=(select auth.uid()) and m.role in ('owner','admin')))
 with check (exists(select 1 from public.organization_members m where m.organization_id=business_knowledge_entries.organization_id and m.user_id=(select auth.uid()) and m.role in ('owner','admin')));
drop policy if exists business_entries_delete on public.business_knowledge_entries;
create policy business_entries_delete on public.business_knowledge_entries for delete to authenticated
 using (exists(select 1 from public.organization_members m where m.organization_id=business_knowledge_entries.organization_id and m.user_id=(select auth.uid()) and m.role in ('owner','admin')));
-- No RAG readiness claim: structured entries need indexing before chatbot retrieval.
