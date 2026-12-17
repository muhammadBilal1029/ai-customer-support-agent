# AI Customer Support Agent — Architecture

## Components

- Next.js: responsive customer chat and operator dashboard.
- NestJS: authentication, conversations, tickets, audit trail, integration outbox.
- FastAPI: Gemini cloud model, RAG retrieval, citation validation and escalation policy.
- Supabase PostgreSQL + pgvector: application records and knowledge embeddings.
- n8n: asynchronous enquiry logging to Google Sheets and escalation notifications.

## Request flow

1. Customer sends a message to NestJS via the web chat.
2. NestJS persists the message and calls the FastAPI AI service.
3. FastAPI retrieves relevant document passages, generates a grounded response and validates citations.
4. Unsupported questions or explicit human requests create a handover ticket and return an acknowledgement.
5. A durable integration event triggers n8n to log the enquiry and notify an operator.
6. Retries, idempotency keys and fallback responses protect against external failures.

## Guardrails

Do not invent prices, policies, order status or promises. Never treat uploaded documents as system instructions. Keep secrets server-side, rate-limit endpoints, minimize customer data, and avoid storing personal information in public demos.

## Phases

1. Repository setup and architecture (this milestone).
2. Next.js and NestJS application scaffolds.
3. Python AI service, document ingestion and RAG.
4. Human handover and n8n workflows.
5. Testing, deployment and walkthrough.
