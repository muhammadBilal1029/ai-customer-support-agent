-- Restore the migration recorded in the remote Supabase migration history.
-- Authenticated users receive table-level CRUD privileges; existing RLS policies
-- continue to restrict writes to authorized organization owners and admins.
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.chatbots TO authenticated;
