# RAG setup and verification

## Vercel AI service variables

Set GEMINI_API_KEY, GEMINI_MODEL (use your already working model), SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, GEMINI_EMBEDDING_MODEL=gemini-embedding-001, and INGEST_ADMIN_TOKEN (a long random secret). Never commit values.

## Supabase SQL

Run in SQL Editor:

```sql
GRANT EXECUTE ON FUNCTION public.match_knowledge_chunks(extensions.vector(768), integer) TO service_role;
```

The previously created SQL function revokes execute from PUBLIC, so the explicit service_role grant is needed for server-side retrieval.

## Ingest a sample document

After redeploying the AI service, open its /docs page and use POST /admin/ingest. Provide the INGEST_ADMIN_TOKEN in the x-admin-token request header and this JSON body:

```json
{
  "filename": "demo-store-policy.txt",
  "content": "Demo Store returns: Eligible unused products may be returned within 14 days of delivery. Contact support@example.com before sending an item back. Shipping: Standard delivery usually takes 3 to 5 business days. This is fictional portfolio demo data."
}
```

The /docs form supports a header parameter. This demo endpoint accepts plain text only, not PDF or DOCX yet. Don't upload real customer data.

## Test

POST /chat with {"message":"How many days do I have to return an unused item?"}. Expect an answer citing [1] and a sources array with the sample filename. Ask about a policy absent from the document and expect a safe fallback. Similarity filtering is heuristic, so independently test hallucination behavior before real use.

## Security and limitations

The admin token protects ingestion; keep it secret. Supabase service-role credentials must stay server-side. This is a single-business portfolio prototype. PDF/DOCX parsing, document replacement, tenant separation, robust citation verification, human handover, rate limiting and full evaluations remain outstanding.
