-- Restore authenticated table privileges for chatbot CRUD.
-- Row-level security policies still restrict writes to organization owners/admins.
grant insert, update, delete on table public.chatbots to authenticated;
