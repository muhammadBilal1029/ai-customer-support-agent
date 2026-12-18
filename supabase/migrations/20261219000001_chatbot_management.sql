-- Chatbot management permissions. Members can read; owners/admins can manage.
alter table public.chatbots add column if not exists updated_at timestamptz not null default now();
alter table public.chatbots add column if not exists description text not null default '';
alter table public.chatbots add column if not exists primary_color text not null default '#6D5DFB';
alter table public.chatbots add column if not exists allowed_domains text[] not null default '{}';
drop policy if exists chatbot_read on public.chatbots;
create policy chatbot_read on public.chatbots for select to authenticated
 using (public.is_organization_member(organization_id));
drop policy if exists chatbot_insert on public.chatbots;
create policy chatbot_insert on public.chatbots for insert to authenticated
 with check (exists(select 1 from public.organization_members m where m.organization_id=chatbots.organization_id and m.user_id=(select auth.uid()) and m.role in ('owner','admin')));
drop policy if exists chatbot_update on public.chatbots;
create policy chatbot_update on public.chatbots for update to authenticated
 using (exists(select 1 from public.organization_members m where m.organization_id=chatbots.organization_id and m.user_id=(select auth.uid()) and m.role in ('owner','admin')))
 with check (exists(select 1 from public.organization_members m where m.organization_id=chatbots.organization_id and m.user_id=(select auth.uid()) and m.role in ('owner','admin')));
drop policy if exists chatbot_delete on public.chatbots;
create policy chatbot_delete on public.chatbots for delete to authenticated
 using (exists(select 1 from public.organization_members m where m.organization_id=chatbots.organization_id and m.user_id=(select auth.uid()) and m.role in ('owner','admin')));
