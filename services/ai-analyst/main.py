"""SatyaSetu Integrity Atlas AI Analyst service (FastAPI + google-antigravity SDK).

Probes a local Ollama server and uses ``google.antigravity.Agent`` with
``LocalOpenAIAgentConfig(...).lightweight()`` and custom grounded evidence tools
when reachable, falling back seamlessly to deterministic tool-grounded citation
synthesis when Ollama is offline or returns an error.
"""

from __future__ import annotations

import asyncio
import json
import os
import sys
from pathlib import Path
from typing import Any

import httpx
import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from google.antigravity import Agent, CapabilitiesConfig, LocalOpenAIAgentConfig
from pydantic import BaseModel, Field

_SERVICE_DIR = Path(__file__).resolve().parent
if str(_SERVICE_DIR) not in sys.path:
    sys.path.insert(0, str(_SERVICE_DIR))

from analyst_data import (  # noqa: E402
    find_relevant_evidence,
    list_caveats,
    lookup_domain,
    lookup_metric,
    synthesize_deterministic_answer,
)

DEFAULT_OLLAMA_URL = os.environ.get("OLLAMA_URL", "http://localhost:11434").rstrip("/")
DEFAULT_MODEL = os.environ.get("OLLAMA_MODEL", "")
OLLAMA_PROBE_TIMEOUT_SEC = 1.5
AGENT_TIMEOUT_SEC = 30.0

SYSTEM_INSTRUCTIONS = """You are the SatyaSetu Integrity Atlas AI Analyst.
Answer policy, governance, and anti-corruption questions strictly from the verified
Integrity Atlas dataset tools (`lookup_metric`, `lookup_domain`, `list_caveats`) and
the grounded evidence provided in the prompt.
Rules:
1. Cite exact figures, units (₹ cr / % / counts), and source attributions.
2. Never invent numbers or extrapolate unverified statistics.
3. Always mention applicable analytical caveats from `list_caveats`.
4. Distinguish clearly between observed historical metrics and modelled 2031 targets.
"""

app = FastAPI(
    title="SatyaSetu Integrity Atlas AI Analyst",
    version="1.0.0",
    description="Tool-grounded anti-corruption evidence analyst powered by google-antigravity + Ollama with deterministic fallback.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)


class AnalyzeRequest(BaseModel):
    """Payload accepted by ``POST /analyze``."""

    question: str = Field(..., min_length=1, description="User question for the Integrity Atlas.")
    metric_id: str | None = Field(default=None, description="Optional canonical metric identifier.")
    domain_id: int | None = Field(default=None, ge=1, le=6, description="Optional blueprint domain ID (1-6).")
    model: str | None = Field(default=None, description="Optional Ollama model override.")


class HealthResponse(BaseModel):
    """Payload returned by ``GET /health``."""

    status: str
    mode: str
    ollama_url: str
    available_models: list[str]


class AnalyzeResponse(BaseModel):
    """Payload returned by ``POST /analyze``."""

    answer: str
    mode: str
    model: str | None
    citations: list[dict[str, Any]]
    caveats: list[dict[str, Any]]
    matched_metrics: list[str]
    matched_domains: list[int]
    disclaimer: str


async def probe_ollama(ollama_url: str = DEFAULT_OLLAMA_URL) -> list[str]:
    """Probe Ollama ``/api/tags`` with a 1.5s timeout and return available model names."""
    tags_url = f"{ollama_url.rstrip('/')}/api/tags"
    try:
        async with httpx.AsyncClient(timeout=OLLAMA_PROBE_TIMEOUT_SEC) as client:
            response = await client.get(tags_url)
            response.raise_for_status()
            payload = response.json()
    except Exception:
        return []

    raw_models = payload.get("models") if isinstance(payload, dict) else None
    if not isinstance(raw_models, list):
        return []
    names: list[str] = []
    for item in raw_models:
        if isinstance(item, dict) and isinstance(item.get("name"), str) and item["name"].strip():
            names.append(item["name"].strip())
    return names


def build_agent_config(model_name: str, ollama_url: str = DEFAULT_OLLAMA_URL) -> LocalOpenAIAgentConfig:
    """Create a lightweight ``LocalOpenAIAgentConfig`` wired to custom Atlas lookup tools."""
    openai_base_url = f"{ollama_url.rstrip('/')}/v1"
    return LocalOpenAIAgentConfig(
        model=model_name,
        base_url=openai_base_url,
        system_instructions=SYSTEM_INSTRUCTIONS,
        capabilities=CapabilitiesConfig(enabled_tools=[]),
        tools=[lookup_metric, lookup_domain, list_caveats],
    ).lightweight()


def _format_citations(evidence: dict[str, Any]) -> list[dict[str, Any]]:
    return [
        {
            "metric_id": m["id"],
            "label": m["label"],
            "value": m["value"],
            "as_of": m["as_of"],
            "source": m["source"],
        }
        for m in evidence["metrics"]
    ]


def _build_grounded_prompt(request: AnalyzeRequest, evidence: dict[str, Any]) -> str:
    context_blob = {
        "question": request.question,
        "metric_id": request.metric_id,
        "domain_id": request.domain_id,
        "metrics": evidence["metrics"],
        "domains": evidence["domains"],
        "caveats": evidence["caveats"],
    }
    return (
        "Answer the user's question concisely using the verified Integrity Atlas evidence below "
        "(and call `lookup_metric`, `lookup_domain`, or `list_caveats` if additional context is needed).\n\n"
        f"EVIDENCE_CONTEXT_JSON:\n{json.dumps(context_blob, ensure_ascii=False, indent=2)}"
    )


@app.get("/health", response_model=HealthResponse)
async def health() -> HealthResponse:
    """Report service status and whether local Ollama models are reachable."""
    available_models = await probe_ollama(DEFAULT_OLLAMA_URL)
    mode = "antigravity-ollama" if available_models else "deterministic-evidence-fallback"
    return HealthResponse(
        status="ok",
        mode=mode,
        ollama_url=DEFAULT_OLLAMA_URL,
        available_models=available_models,
    )


@app.post("/analyze", response_model=AnalyzeResponse)
async def analyze(request: AnalyzeRequest) -> AnalyzeResponse:
    """Analyze a corruption/DPI question via Antigravity+Ollama or deterministic fallback."""
    evidence = find_relevant_evidence(
        question=request.question,
        metric_id=request.metric_id,
        domain_id=request.domain_id,
    )
    citations = _format_citations(evidence)
    caveats = evidence["caveats"]
    disclaimer = (
        "Grounded exclusively in verified SatyaSetu Integrity Atlas report metrics; "
        "modelled 2031 targets are separated from observed statistics."
    )

    available_models = await probe_ollama(DEFAULT_OLLAMA_URL)
    chosen_model: str | None = None
    if available_models:
        if request.model and request.model in available_models:
            chosen_model = request.model
        elif DEFAULT_MODEL and DEFAULT_MODEL in available_models:
            chosen_model = DEFAULT_MODEL
        else:
            chosen_model = available_models[0]

    if chosen_model:
        try:
            config = build_agent_config(chosen_model, DEFAULT_OLLAMA_URL)
            prompt = _build_grounded_prompt(request, evidence)

            async def _run_agent() -> str:
                async with Agent(config) as agent:
                    response = await agent.chat(prompt)
                    return (await response.text()).strip()

            answer_text = await asyncio.wait_for(_run_agent(), timeout=AGENT_TIMEOUT_SEC)
            if answer_text:
                return AnalyzeResponse(
                    answer=answer_text,
                    mode="antigravity-ollama",
                    model=chosen_model,
                    citations=citations,
                    caveats=caveats,
                    matched_metrics=evidence["matched_metric_ids"],
                    matched_domains=evidence["matched_domain_ids"],
                    disclaimer=disclaimer,
                )
        except Exception:
            # Fall back deterministically whenever Ollama errors, times out, or returns empty text.
            pass

    fallback_answer = synthesize_deterministic_answer(request.question, evidence)
    return AnalyzeResponse(
        answer=fallback_answer,
        mode="deterministic-evidence-fallback",
        model=None,
        citations=citations,
        caveats=caveats,
        matched_metrics=evidence["matched_metric_ids"],
        matched_domains=evidence["matched_domain_ids"],
        disclaimer=disclaimer,
    )


if __name__ == "__main__":
    uvicorn.run(app, host="127.0.0.1", port=8090)
