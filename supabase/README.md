# SupportPilot AI — database migrations

All new schema changes should be committed as timestamped SQL files under `supabase/migrations/`. Never put database passwords or service keys in this repository.

## One-time setup
1. In GitHub repository **Settings → Secrets and variables → Actions**, add the repository secret `SUPABASE_DB_URL`. Use the **Postgres connection string** from Supabase → Connect (prefer the session pooler if IPv4 is required), with the real database password. Do not use the Supabase HTTPS project URL or API key.
2. In **Settings → Environments**, create `production-database` and configure required reviewers where your GitHub plan supports them. The job uses this environment for production changes.
3. In **Actions → Supabase database migrations**, run **Run workflow**. The job previews and applies pending migrations. It also runs automatically on pushes to `main` that change the migration files.
4. Inspect the Actions log. A migration is complete only when the workflow succeeds. GitHub deployment alone does not update the database.

## Existing projects
This repository already had schema created manually before adopting migrations. The first managed migration only creates `business_knowledge_documents` and its policies; it does not recreate the existing organization tables. Do not replay old manual schema scripts as new migrations. If Supabase migration history already contains different versions, reconcile the history before pushing.

## Safety
- Use forward-only, reviewed, additive migrations. Do not modify an already applied migration.
- Run and review on a staging database before applying destructive changes to production.
- The workflow does not execute arbitrary SQL files from `database/`; only `supabase/migrations/` is managed.
- Changes are not rolled back automatically if a migration fails. Inspect and repair failures before retrying.
- If required reviewers are not available for your repository plan, enforce approvals through protected branches and pull requests.
