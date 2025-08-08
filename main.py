import os
import re
from typing import Optional
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from dotenv import load_dotenv
from fastapi.middleware.cors import CORSMiddleware  

load_dotenv()

import google.generativeai as genai

API_KEY = os.getenv("GEMINI_API_KEY")
MODEL_NAME = os.getenv("GEMINI_MODEL", "gemini-1.5-flash")

if not API_KEY:
    raise RuntimeError("GEMINI_API_KEY não configurada no .env")

genai.configure(api_key=API_KEY)

app = FastAPI(title="Gerador de Código via Gemini")

class GenRequest(BaseModel):
    question: str
    language: Optional[str] = None

def clean_code(text: str) -> str:
    if text is None:
        return ""
    m = re.search(r"```[\w+-]*\n(.*?)```", text, re.DOTALL)
    if m:
        return m.group(1).strip()
    return text.strip()

SYSTEM_INSTRUCTIONS = (
    "Você é um gerador de código. Responda somente com código, sem explicações. "
    "Se a linguagem for especificada, gere nessa linguagem. "
    "Evite comentários extensos e não use markdown na resposta final."
)

app = FastAPI(title="Gerador de Código via Gemini")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)


@app.post("/generate-code")
def generate_code(req: GenRequest):
    prompt = []
    prompt.append(SYSTEM_INSTRUCTIONS)
    if req.language:
        prompt.append(f"Linguagem solicitada: {req.language}.")
    prompt.append("Tarefa do usuário:")
    prompt.append(req.question)

    full_prompt = "\n".join(prompt)

    try:
        model = genai.GenerativeModel(MODEL_NAME)
        resp = model.generate_content(
            full_prompt,
            generation_config={
                "temperature": 0.2,
                "top_p": 0.9,
                "top_k": 40,
                "max_output_tokens": 2048,
            },
            safety_settings=None,
        )
        if not resp or not resp.text:
            raise RuntimeError("Resposta vazia do modelo")
        code = clean_code(resp.text)
        return {"code": code}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
