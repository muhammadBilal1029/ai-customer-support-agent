-- Persist a browser-scoped visitor key and source domain for public chat history.
alter table public.public_conversations
  add column if not exists visitor_id uuid,
  add column if not exists source_domain text;

create index if not exists public_conversations_visitor_idx
  on public.public_conversations(chatbot_id, visitor_id, updated_at desc)
  where visitor_id is not null;
