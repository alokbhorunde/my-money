from fastapi import FastAPI, APIRouter, UploadFile, File, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
import os
import logging
import tempfile
from pathlib import Path
from pydantic import BaseModel
from typing import List, Optional

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

EMERGENT_LLM_KEY = os.environ.get('EMERGENT_LLM_KEY')

app = FastAPI()
api_router = APIRouter(prefix="/api")

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)


class CategorySuggestRequest(BaseModel):
    note: str
    categories: List[str]
    transaction_type: Optional[str] = "expense"


class CategorySuggestResponse(BaseModel):
    category: str
    confidence: float


class InsightsRequest(BaseModel):
    month_label: str
    currency: str = "USD"
    expense_total: float
    income_total: float
    top_expense_categories: List[dict]  # [{name, amount}]
    transaction_count: int


class InsightsResponse(BaseModel):
    summary: str
    tips: List[str]


class VoiceParseRequest(BaseModel):
    text: str
    categories: List[str]


class VoiceParseResponse(BaseModel):
    amount: Optional[float] = None
    note: Optional[str] = None
    category: Optional[str] = None
    transaction_type: str = "expense"


@api_router.get("/")
async def root():
    return {"message": "MyMoney API"}


@api_router.get("/health")
async def health():
    return {"status": "ok", "ai_enabled": bool(EMERGENT_LLM_KEY)}


@api_router.post("/ai/suggest-category", response_model=CategorySuggestResponse)
async def suggest_category(req: CategorySuggestRequest):
    if not EMERGENT_LLM_KEY or not req.note.strip() or not req.categories:
        return CategorySuggestResponse(category=req.categories[0] if req.categories else "Other", confidence=0.0)
    try:
        from emergentintegrations.llm.chat import LlmChat, UserMessage
        import uuid
        chat = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=f"cat-{uuid.uuid4()}",
            system_message=(
                "You are a fast finance categorizer. "
                "Given a transaction note and a list of categories, pick the SINGLE best matching category. "
                "Reply ONLY with the exact category name from the list, nothing else."
            ),
        ).with_model("anthropic", "claude-haiku-4-5-20251001")

        prompt = (
            f"Transaction type: {req.transaction_type}\n"
            f"Note: {req.note}\n"
            f"Categories: {', '.join(req.categories)}\n\n"
            "Reply with exactly one category name from the list above."
        )
        resp = await chat.send_message(UserMessage(text=prompt))
        text = (resp or "").strip().strip('"').strip("'")
        # normalize match
        match = next((c for c in req.categories if c.lower() == text.lower()), None)
        if not match:
            match = next((c for c in req.categories if c.lower() in text.lower() or text.lower() in c.lower()), None)
        return CategorySuggestResponse(category=match or req.categories[0], confidence=0.85 if match else 0.3)
    except Exception as e:
        logger.error(f"suggest-category error: {e}")
        return CategorySuggestResponse(category=req.categories[0], confidence=0.0)


@api_router.post("/ai/insights", response_model=InsightsResponse)
async def monthly_insights(req: InsightsRequest):
    if not EMERGENT_LLM_KEY:
        return InsightsResponse(
            summary=f"You spent {req.currency} {req.expense_total:.2f} across {req.transaction_count} transactions.",
            tips=["Add AI key to enable smart insights."],
        )
    try:
        from emergentintegrations.llm.chat import LlmChat, UserMessage
        import uuid, json
        chat = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=f"insights-{uuid.uuid4()}",
            system_message=(
                "You are a friendly personal finance coach. "
                "Reply ONLY with strict JSON: {\"summary\": string, \"tips\": [string, string, string]}. "
                "Summary must be under 24 words. Each tip under 16 words. Tone: warm, encouraging."
            ),
        ).with_model("anthropic", "claude-haiku-4-5-20251001")

        prompt = (
            f"Month: {req.month_label}\n"
            f"Currency: {req.currency}\n"
            f"Total expenses: {req.expense_total}\n"
            f"Total income: {req.income_total}\n"
            f"Transaction count: {req.transaction_count}\n"
            f"Top expense categories: {req.top_expense_categories}\n\n"
            "Return only valid JSON."
        )
        resp = await chat.send_message(UserMessage(text=prompt))
        text = (resp or "").strip()
        if text.startswith("```"):
            text = text.strip("`")
            if text.lower().startswith("json"):
                text = text[4:]
            text = text.strip()
        data = json.loads(text)
        return InsightsResponse(
            summary=str(data.get("summary", ""))[:200],
            tips=[str(t)[:120] for t in (data.get("tips") or [])][:3],
        )
    except Exception as e:
        logger.error(f"insights error: {e}")
        return InsightsResponse(
            summary=f"You spent {req.currency} {req.expense_total:.2f} this month.",
            tips=["Track daily to spot patterns.", "Set a small weekly budget for treats."],
        )


@api_router.post("/voice/transcribe")
async def voice_transcribe(file: UploadFile = File(...)):
    if not EMERGENT_LLM_KEY:
        raise HTTPException(500, "Voice service not configured")
    try:
        from emergentintegrations.llm.openai.speech_to_text import OpenAISpeechToText
        suffix = Path(file.filename or "audio.m4a").suffix.lower() or ".m4a"
        if suffix.lstrip('.') not in ["mp3", "mp4", "mpeg", "mpga", "m4a", "wav", "webm"]:
            suffix = ".m4a"
        with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp:
            content = await file.read()
            tmp.write(content)
            tmp_path = tmp.name
        try:
            stt = OpenAISpeechToText(api_key=EMERGENT_LLM_KEY)
            resp = await stt.transcribe(file=tmp_path, model="whisper-1", response_format="text")
            text = resp if isinstance(resp, str) else getattr(resp, "text", str(resp))
            return {"text": (text or "").strip()}
        finally:
            try:
                os.remove(tmp_path)
            except Exception:
                pass
    except Exception as e:
        logger.error(f"transcribe error: {e}")
        raise HTTPException(500, f"Transcription failed: {str(e)}")


@api_router.post("/voice/parse", response_model=VoiceParseResponse)
async def voice_parse(req: VoiceParseRequest):
    if not EMERGENT_LLM_KEY or not req.text.strip():
        return VoiceParseResponse()
    try:
        from emergentintegrations.llm.chat import LlmChat, UserMessage
        import uuid, json
        chat = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=f"voice-{uuid.uuid4()}",
            system_message=(
                "You parse spoken finance entries into JSON. "
                "Reply ONLY with strict JSON: "
                "{\"amount\": number|null, \"note\": string, \"category\": string, \"transaction_type\": \"expense\"|\"income\"|\"transfer\"}. "
                "Pick category exactly from the provided list. If unclear, use the first category."
            ),
        ).with_model("anthropic", "claude-haiku-4-5-20251001")
        prompt = (
            f"Spoken text: {req.text}\n"
            f"Categories: {', '.join(req.categories)}\n\n"
            "Return only valid JSON."
        )
        resp = await chat.send_message(UserMessage(text=prompt))
        text = (resp or "").strip()
        if text.startswith("```"):
            text = text.strip("`")
            if text.lower().startswith("json"):
                text = text[4:]
            text = text.strip()
        data = json.loads(text)
        cat = data.get("category")
        if cat and req.categories:
            match = next((c for c in req.categories if c.lower() == str(cat).lower()), None)
            cat = match or req.categories[0]
        return VoiceParseResponse(
            amount=float(data["amount"]) if data.get("amount") is not None else None,
            note=str(data.get("note") or req.text)[:120],
            category=cat,
            transaction_type=str(data.get("transaction_type") or "expense"),
        )
    except Exception as e:
        logger.error(f"voice-parse error: {e}")
        return VoiceParseResponse(note=req.text)


app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)
