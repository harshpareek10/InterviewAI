"""FastAPI microservice for InterviewAI NLP answer evaluation and PDF resume analysis."""

from __future__ import annotations

from typing import List, Optional

from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from pydantic import BaseModel, Field

from evaluator.nlp_evaluator import EvaluationRequest, get_evaluator
from resume.analyzer import ROLE_PROFILES, analyze_resume_text, extract_pdf_text

app = FastAPI(
    title="InterviewAI AI/ML Service",
    description="NLP-based interview answer evaluation and PDF resume skill-gap analyzer",
    version="1.0.0",
)

MAX_PDF_BYTES = 5 * 1024 * 1024  # 5 MB


class EvaluatePayload(BaseModel):
    questionText: str = Field(..., min_length=3)
    candidateAnswer: str = Field(default="")
    sampleAnswer: str = Field(default="")
    evaluationKeywords: List[str] = Field(default_factory=list)
    category: str = Field(default="")
    subtopic: str = Field(default="")
    difficulty: str = Field(default="Intermediate")


class ResumeTextPayload(BaseModel):
    resumeText: str = Field(..., min_length=25)
    targetRole: str = Field(default="Full Stack Developer")


@app.get("/health")
def health_check():
    return {
        "success": True,
        "status": "ok",
        "service": "interviewai-ai-service",
        "supportedRoles": list(ROLE_PROFILES.keys()),
    }


@app.post("/evaluate")
def evaluate_answer(payload: EvaluatePayload):
    evaluator = get_evaluator()
    result = evaluator.evaluate(
        EvaluationRequest(
            questionText=payload.questionText,
            candidateAnswer=payload.candidateAnswer,
            sampleAnswer=payload.sampleAnswer,
            evaluationKeywords=payload.evaluationKeywords,
            category=payload.category,
            subtopic=payload.subtopic,
            difficulty=payload.difficulty,
        )
    )
    return {"success": True, "evaluation": result}


@app.post("/analyze-resume")
async def analyze_resume(
    file: UploadFile = File(...),
    targetRole: str = Form(default="Full Stack Developer"),
):
    if not file.filename or not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files (.pdf) are supported.")

    contents = await file.read()
    if not contents:
        raise HTTPException(status_code=400, detail="Uploaded PDF file is empty.")
    if len(contents) > MAX_PDF_BYTES:
        raise HTTPException(status_code=400, detail="PDF file size exceeds the 5 MB limit.")
    if not contents.startswith(b"%PDF-"):
        raise HTTPException(status_code=400, detail="Invalid PDF file header. Please upload a valid PDF.")

    try:
        text, page_count = extract_pdf_text(contents)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc

    analysis = analyze_resume_text(text, target_role=targetRole)
    analysis["pageCount"] = page_count
    analysis["characterCount"] = len(text)
    return {"success": True, "analysis": analysis}


@app.post("/analyze-resume-text")
def analyze_resume_from_text(payload: ResumeTextPayload):
    analysis = analyze_resume_text(payload.resumeText, target_role=payload.targetRole)
    return {"success": True, "analysis": analysis}
