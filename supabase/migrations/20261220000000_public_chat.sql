-- Public visitor conversations. Only the AI service service_role may write/read these rows.
alter table public.chatbots add column if not exists allowed_domains text[] not null default '{}';
create table if not exists public.public_conversations (
 id uuid primary key default gen_random_uuid(),
 chatbot_id uuid not null references public.chatbots(id) on delete cascade,
 organization_id uuid not null references public.organizations(id) on delete cascade,
 status text not null default 'open' check(status in ('open','needs_human','closed')),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create index if not exists public_conversations_org_created_idx on public.public_conversations(organization_id,created_at desc);
create index if not exists public_conversations_bot_status_idx on public.public_conversations(chatbot_id,status,created_at desc);
create table if not exists public.public_messages (
 id uuid primary key default gen_random_uuid(),
 conversation_id uuid not null references public.public_conversations(id) on delete cascade,
 role text not null check(role in ('user','assistant','agent')),
 content text not null check(char_length(content) between 1 and 5000),
 created_at timestamptz not null default now()
);
create index if not exists public_messages_conversation_idx on public.public_messages(conversation_id,created_at);
alter table public.public_conversations enable row level security;
alter table public.public_messages enable row level security;
revoke all on public.public_conversations,public.public_messages from anon,authenticated,public;
grant select,insert,update,delete on public.public_conversations,public.public_messages to service_role;
