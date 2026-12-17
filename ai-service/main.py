import os
import httpx
from fastapi import FastAPI
from pydantic import BaseModel, Field

app = FastAPI(title="SupportPilot AI Service")

class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=2000)

@app.get("/health")
def health():
    return {"status": "ok"}

@app.post("/chat")
async def chat(body: ChatRequest):
    api_key = os.getenv("GEMINI_API_KEY")
    model = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")
    if not api_key:
        return {"reply": "AI support is not configured yet. Please contact a human agent."}
    prompt = ("You are a customer support demo assistant. No business policy documents are connected yet. "
              "Never invent prices, shipping, refunds, guarantees, or order status. "
              "For policy-specific questions or human requests, say a human agent is needed. "
              "Keep responses short and clear. Customer message: " + body.message)
    try:
        async with httpx.AsyncClient(timeout=15.0) as client:
            result = await client.post(
                f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent",
                headers={"x-goog-api-key": api_key},
                json={"contents": [{"parts": [{"text": prompt}]}], "generationConfig": {"temperature": 0.1}},
            )
            result.raise_for_status()
            data = result.json()
            text = data["candidates"][0]["content"]["parts"][0]["text"]
            return {"reply": text}
    except (httpx.HTTPError, KeyError, IndexError, TypeError):
        return {"reply": "AI support is temporarily unavailable. Please contact a human agent."}
