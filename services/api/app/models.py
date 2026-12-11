from __future__ import annotations

from datetime import datetime, timezone
from typing import Any, Literal
from pydantic import BaseModel, Field


class ToolProvenance(BaseModel):
    source: str
    url: str
    retrieved_at: str = Field(
        default_factory=lambda: datetime.now(timezone.utc).isoformat()
    )
    cache_hit: bool = False
    mode: Literal["live_api", "cached_api", "curated_snapshot"] = "live_api"


class ToolEnvelope(BaseModel):
    tool_name: str
    status: Literal["ok", "not_found", "error"]
    provenance: ToolProvenance
    data: dict[str, Any] = Field(default_factory=dict)
    error_message: str | None = None


class ToolExecuteRequest(BaseModel):
    tool_name: str
    arguments: dict[str, Any] = Field(default_factory=dict)


class EvidenceItem(BaseModel):
    evidence_id: str
    agent: str
    tool: str
    accession: str | None = None
    claim: str
    metrics: dict[str, Any] = Field(default_factory=dict)
    provenance_url: str
    verified: bool = True


class CriticIssue(BaseModel):
    severity: Literal["critical", "warning"]
    code: str
    message: str


class CriticReport(BaseModel):
    passed: bool
    deterministic_checks: dict[str, bool]
    issues: list[CriticIssue] = Field(default_factory=list)
    grounding_score: float = 1.0


class AgentRunRequest(BaseModel):
    query: str = Field(..., min_length=2, max_length=500)
    gene_or_accession: str | None = None
    variant: str | None = None
    llm_mode: Literal["grounded_demo", "gemini_byok", "openai_byok"] = "grounded_demo"
    api_key: str | None = None
    model: str | None = None


class TutorChatRequest(BaseModel):
    lesson_id: str
    message: str = Field(..., min_length=1, max_length=2000)
    hint_level: int = Field(default=1, ge=1, le=3)
    workspace_state: dict[str, Any] = Field(default_factory=dict)
    llm_mode: Literal["grounded_demo", "gemini_byok", "openai_byok"] = "grounded_demo"
    api_key: str | None = None


class TutorChatResponse(BaseModel):
    agent_role: str
    hint_level: int
    reply: str
    guiding_questions: list[str] = Field(default_factory=list)
    concept_tags: list[str] = Field(default_factory=list)
