-- Allow the trusted AI service (service_role key) to read tenant knowledge
-- after it independently verifies the caller's Supabase JWT and organization membership.
-- RLS remains enabled; service_role is the only additional database role granted access.
grant select on public.business_knowledge_entries to service_role;
grant select on public.business_knowledge_documents to service_role;
