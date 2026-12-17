"""Unit and API tests for InterviewAI Python NLP evaluation & PDF resume analyzer."""

from fastapi.testclient import TestClient

from app import app
from evaluator.nlp_evaluator import EvaluationRequest, LocalNLPEvaluator
from resume.analyzer import analyze_resume_text

client = TestClient(app)


def test_health():
    res = client.get("/health")
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "ok"


def test_evaluator_strong_vs_partial_vs_empty_vs_irrelevant():
    evaluator = LocalNLPEvaluator()
    q = "What is the difference between let, const and var in JavaScript?"
    sample = (
        "var is function-scoped, allows redeclaration and reassignment, and is hoisted as undefined. "
        "let and const are block-scoped, hoisted in the temporal dead zone, and cannot be redeclared. "
        "let allows reassignment while const creates an immutable binding."
    )
    keywords = [
        "block scope",
        "function scope",
        "hoisting",
        "temporal dead zone",
        "reassignment",
        "redeclaration",
        "const immutable binding",
    ]

    strong = evaluator.evaluate(
        EvaluationRequest(
            questionText=q,
            candidateAnswer=(
                "In JavaScript, var is function scoped and gets hoisted with undefined, and it allows both "
                "redeclaration and reassignment. By contrast, let and const are block scoped and stay in the "
                "temporal dead zone until initialized, so neither can be redeclared in the same scope. For example, "
                "use const for an immutable binding like an API URL, and let when reassignment is required."
            ),
            sampleAnswer=sample,
            evaluationKeywords=keywords,
        )
    )
    assert strong["score"] >= 80
    assert len(strong["correctConcepts"]) >= 5

    partial = evaluator.evaluate(
        EvaluationRequest(
            questionText=q,
            candidateAnswer="let is block scoped, const is block scoped and used for constants, var is function scoped.",
            sampleAnswer=sample,
            evaluationKeywords=keywords,
        )
    )
    assert 45 <= partial["score"] < strong["score"]
    assert len(partial["missingConcepts"]) >= 2

    empty = evaluator.evaluate(
        EvaluationRequest(
            questionText=q,
            candidateAnswer="",
            sampleAnswer=sample,
            evaluationKeywords=keywords,
        )
    )
    assert empty["score"] == 0

    irrelevant = evaluator.evaluate(
        EvaluationRequest(
            questionText=q,
            candidateAnswer="I enjoy eating pizza and playing football on weekends with my friends.",
            sampleAnswer=sample,
            evaluationKeywords=keywords,
        )
    )
    assert irrelevant["score"] <= 30


def test_resume_analyzer_skill_matching():
    sample_resume = """
    Aman Sharma
    Skills: Python, JavaScript, React, SQL, Machine Learning, Git
    Experience:
    Software Intern at TechCorp - Built REST APIs and analytics dashboards.
    Projects:
    Interview Prep Tool - Created React frontend and Python backend.
    """
    result = analyze_resume_text(sample_resume, target_role="Machine Learning")
    assert "Python" in result["extractedSkills"]
    assert "Machine Learning" in result["extractedSkills"]
    assert "Scikit-learn" in result["missingSkills"] or "Docker" in result["missingSkills"]
    assert 10 <= result["resumeScore"] <= 98
    assert len(result["experienceHighlights"]) >= 1
    assert len(result["projectHighlights"]) >= 1


def _build_minimal_pdf(text: str) -> bytes:
    """Create a minimal valid single-page PDF containing text without external deps."""
    escaped = text.replace("\\", "\\\\").replace("(", "\\(").replace(")", "\\)")
    stream = f"BT\n/F1 12 Tf\n72 720 Td\n({escaped}) Tj\nET\n".encode("latin-1")
    objs = [
        b"1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n",
        b"2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n",
        b"3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n",
        f"4 0 obj\n<< /Length {len(stream)} >>\nstream\n".encode("latin-1") + stream + b"endstream\nendobj\n",
        b"5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n",
    ]
    out = bytearray(b"%PDF-1.4\n")
    offsets = [0]
    for obj in objs:
        offsets.append(len(out))
        out.extend(obj)
    xref_pos = len(out)
    out.extend(f"xref\n0 {len(offsets)}\n0000000000 65535 f \n".encode("latin-1"))
    for off in offsets[1:]:
        out.extend(f"{off:010d} 00000 n \n".encode("latin-1"))
    out.extend(
        f"trailer\n<< /Size {len(offsets)} /Root 1 0 R >>\nstartxref\n{xref_pos}\n%%EOF\n".encode("latin-1")
    )
    return bytes(out)


def test_resume_pdf_upload_endpoint():
    pdf_bytes = _build_minimal_pdf(
        "Aman Resume Skills: Python, JavaScript, React, SQL, Machine Learning, Git, Node.js, Express"
    )
    res = client.post(
        "/analyze-resume",
        files={"file": ("resume.pdf", pdf_bytes, "application/pdf")},
        data={"targetRole": "Full Stack Developer"},
    )
    assert res.status_code == 200
    body = res.json()
    assert body["success"] is True
    assert "React" in body["analysis"]["extractedSkills"]
    assert "Docker" in body["analysis"]["missingSkills"]


def test_resume_rejects_non_pdf():
    res = client.post(
        "/analyze-resume",
        files={"file": ("notes.txt", b"hello", "text/plain")},
        data={"targetRole": "Backend Developer"},
    )
    assert res.status_code == 400
