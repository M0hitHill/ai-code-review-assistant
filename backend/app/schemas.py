from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator


Severity = Literal["critical", "high", "medium", "low", "info"]
Category = Literal[
    "bug", "security", "performance", "maintainability", "style", "other"
]


class ReviewRequest(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    code: str = Field(min_length=1, max_length=20_000)
    language: str = Field(min_length=1, max_length=40)
    focus: str = Field(default="correctness, security, performance", max_length=300)

    @field_validator("code")
    @classmethod
    def code_must_not_be_blank(cls, value: str) -> str:
        if not value.strip():
            raise ValueError("Code cannot be empty.")
        return value

    @field_validator("language")
    @classmethod
    def language_must_not_be_blank(cls, value: str) -> str:
        if not value.strip():
            raise ValueError("Language cannot be empty.")
        return value


class Finding(BaseModel):
    title: str = Field(min_length=1, max_length=180)
    severity: Severity = "info"
    category: Category = "other"
    line: int | None = Field(default=None, ge=1)
    explanation: str = Field(min_length=1, max_length=2000)
    recommendation: str = Field(min_length=1, max_length=2000)


class ReviewResponse(BaseModel):
    summary: str
    overall_assessment: str
    findings: list[Finding] = Field(default_factory=list, max_length=30)
    strengths: list[str] = Field(default_factory=list, max_length=15)
    next_steps: list[str] = Field(default_factory=list, max_length=15)
