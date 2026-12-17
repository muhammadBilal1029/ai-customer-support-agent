-- SupportPilot multi-tenant foundation, additive migration.
-- Existing single-store RAG tables and function remain unchanged.
CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA extensions;
CREATE TABLE IF NOT EXISTS public.organizations (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 name text NOT NULL CHECK (length(trim(name)) BETWEEN 2 AND 120),
 slug text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS public.organization_members (
 organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
 user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
 role text NOT NULL DEFAULT 'member' CHECK (role IN ('owner','admin','member')),
 created_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY (organization_id,user_id)
);
CREATE TABLE IF NOT EXISTS public.chatbots (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
 name text NOT NULL CHECK (length(trim(name)) BETWEEN 2 AND 120),
 welcome_message text NOT NULL DEFAULT 'How can I help?',
 is_active boolean NOT NULL DEFAULT false,
 created_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE (id,organization_id)
);
CREATE TABLE IF NOT EXISTS public.tenant_documents (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
 filename text NOT NULL,
 status text NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','ready','failed')),
 created_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE (id,organization_id)
);
CREATE TABLE IF NOT EXISTS public.tenant_chunks (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 organization_id uuid NOT NULL,
 document_id uuid NOT NULL,
 content text NOT NULL,
 chunk_index integer NOT NULL CHECK(chunk_index >= 0),
 page_number integer,
 embedding extensions.vector(768),
 created_at timestamptz NOT NULL DEFAULT now(),
 FOREIGN KEY(document_id,organization_id) REFERENCES public.tenant_documents(id,organization_id) ON DELETE CASCADE,
 UNIQUE(document_id,chunk_index)
);
CREATE INDEX IF NOT EXISTS idx_org_members_user ON public.organization_members(user_id);
CREATE INDEX IF NOT EXISTS idx_chatbots_org ON public.chatbots(organization_id);
CREATE INDEX IF NOT EXISTS idx_tenant_docs_org ON public.tenant_documents(organization_id,status);
CREATE INDEX IF NOT EXISTS idx_tenant_chunks_org ON public.tenant_chunks(organization_id);
ALTER TABLE public.organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.organization_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chatbots ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tenant_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tenant_chunks ENABLE ROW LEVEL SECURITY;
-- Avoid recursive RLS checks: membership lookup uses a security-definer helper.
CREATE OR REPLACE FUNCTION public.is_organization_member(p_org uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = '' AS $$
 SELECT EXISTS (
  SELECT 1 FROM public.organization_members m
  WHERE m.organization_id = p_org AND m.user_id = (SELECT auth.uid())
 );
$$;
REVOKE ALL ON FUNCTION public.is_organization_member(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_organization_member(uuid) TO authenticated;
DROP POLICY IF EXISTS org_member_read ON public.organizations;
CREATE POLICY org_member_read ON public.organizations FOR SELECT TO authenticated
USING (public.is_organization_member(id));
DROP POLICY IF EXISTS member_read ON public.organization_members;
CREATE POLICY member_read ON public.organization_members FOR SELECT TO authenticated
USING (public.is_organization_member(organization_id));
DROP POLICY IF EXISTS chatbot_read ON public.chatbots;
CREATE POLICY chatbot_read ON public.chatbots FOR SELECT TO authenticated
USING (public.is_organization_member(organization_id));
DROP POLICY IF EXISTS doc_read ON public.tenant_documents;
CREATE POLICY doc_read ON public.tenant_documents FOR SELECT TO authenticated
USING (public.is_organization_member(organization_id));
-- No client-side chunk access or write policies: only trusted server operations.
REVOKE ALL ON public.tenant_chunks FROM PUBLIC,anon,authenticated;
REVOKE INSERT,UPDATE,DELETE ON public.organizations,public.organization_members,public.chatbots,public.tenant_documents FROM anon,authenticated;
GRANT SELECT ON public.organizations,public.organization_members,public.chatbots,public.tenant_documents TO authenticated;
GRANT SELECT,INSERT,UPDATE,DELETE ON public.organizations,public.organization_members,public.chatbots,public.tenant_documents,public.tenant_chunks TO service_role;
-- Tenant-scoped retrieval. The organization identifier MUST be verified by the backend.
CREATE OR REPLACE FUNCTION public.match_tenant_chunks(
 p_organization_id uuid,
 query_embedding extensions.vector(768),
 match_count integer DEFAULT 5
) RETURNS TABLE(id uuid,document_id uuid,content text,page_number integer,similarity double precision)
LANGUAGE sql STABLE SET search_path = '' AS $$
 SELECT c.id,c.document_id,c.content,c.page_number,
  (1 - (c.embedding OPERATOR(extensions.<=>) query_embedding))::double precision
 FROM public.tenant_chunks c
 JOIN public.tenant_documents d ON d.id=c.document_id AND d.organization_id=c.organization_id
 WHERE c.organization_id=p_organization_id AND d.status='ready' AND c.embedding IS NOT NULL
 ORDER BY c.embedding OPERATOR(extensions.<=>) query_embedding
 LIMIT LEAST(GREATEST(match_count,1),20);
$$;
REVOKE ALL ON FUNCTION public.match_tenant_chunks(uuid,extensions.vector(768),integer) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.match_tenant_chunks(uuid,extensions.vector(768),integer) TO service_role;
-- Provision organizations and owners only through a trusted authenticated server workflow.
