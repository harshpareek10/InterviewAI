"""PDF Resume extraction and skill-gap analysis module for InterviewAI."""

from __future__ import annotations

import io
import re
from typing import Any, Dict, List, Tuple

from pypdf import PdfReader

# Canonical skill name -> regex patterns for accurate boundary-safe matching
SKILL_TAXONOMY: Dict[str, List[str]] = {
    "HTML": [r"\bhtml5?\b"],
    "CSS": [r"\bcss3?\b"],
    "JavaScript": [r"\bjavascript\b", r"\bjs\b", r"\bes6\+?\b"],
    "TypeScript": [r"\btypescript\b", r"\bts\b"],
    "React": [r"\breact(?:\.js|js)?\b"],
    "Next.js": [r"\bnext(?:\.js|js)\b"],
    "Vue.js": [r"\bvue(?:\.js|js)?\b"],
    "Angular": [r"\bangular\b"],
    "Tailwind CSS": [r"\btailwind(?:\s+css)?\b"],
    "Bootstrap": [r"\bbootstrap\b"],
    "Redux": [r"\bredux\b"],
    "Webpack": [r"\bwebpack\b"],
    "Vite": [r"\bvite\b"],
    "Node.js": [r"\bnode(?:\.js|js)?\b"],
    "Express.js": [r"\bexpress(?:\.js|js)?\b"],
    "REST APIs": [r"\brest(?:ful)?\s*apis?\b", r"\brest\b"],
    "GraphQL": [r"\bgraphql\b"],
    "Python": [r"\bpython\b"],
    "Java": [r"\bjava\b"],
    "C++": [r"\bc\+\+\b"],
    "C": [r"(?<![a-zA-Z0-9+#])c(?![a-zA-Z0-9+#])"],
    "Go": [r"\bgolang\b"],
    "Django": [r"\bdjango\b"],
    "Flask": [r"\bflask\b"],
    "FastAPI": [r"\bfastapi\b"],
    "Spring Boot": [r"\bspring\s*boot\b"],
    "MongoDB": [r"\bmongodb\b", r"\bmongoose\b"],
    "SQL": [r"\bsql\b", r"\bmysql\b", r"\bpostgresql\b", r"\bpostgres\b", r"\bsqlite\b"],
    "PostgreSQL": [r"\bpostgresql\b", r"\bpostgres\b"],
    "MySQL": [r"\bmysql\b"],
    "Redis": [r"\bredis\b"],
    "Docker": [r"\bdocker\b"],
    "Kubernetes": [r"\bkubernetes\b", r"\bk8s\b"],
    "AWS": [r"\baws\b", r"\bamazon web services\b", r"\bec2\b", r"\bs3\b", r"\blambda\b"],
    "Azure": [r"\bazure\b"],
    "GCP": [r"\bgcp\b", r"\bgoogle cloud\b"],
    "Git": [r"\bgit\b", r"\bgithub\b", r"\bgitlab\b"],
    "CI/CD": [r"\bci\s*/\s*cd\b", r"\bgithub actions\b", r"\bjenkins\b"],
    "Linux": [r"\blinux\b", r"\bubuntu\b", r"\bbash\b", r"\bshell scripting\b"],
    "System Design": [r"\bsystem\s+design\b", r"\bmicroservices\b", r"\bload\s+balancing\b"],
    "Data Structures & Algorithms": [r"\bdsa\b", r"\bdata structures\b", r"\balgorithms\b"],
    "OOP": [r"\boop\b", r"\bobject[- ]oriented\b"],
    "JWT": [r"\bjwt\b", r"\bjson web tokens?\b", r"\boauth\b"],
    "Unit Testing": [r"\bpytest\b", r"\bjest\b", r"\bunit testing\b", r"\bmocha\b", r"\btesting\b"],
    "Excel": [r"\bexcel\b", r"\badvanced excel\b"],
    "Power BI": [r"\bpower\s*bi\b"],
    "Tableau": [r"\btableau\b"],
    "Pandas": [r"\bpandas\b"],
    "NumPy": [r"\bnumpy\b"],
    "Statistics": [r"\bstatistics\b", r"\bstatistical\b", r"\bhypothesis testing\b", r"\ba/b testing\b"],
    "Data Visualization": [r"\bmatplotlib\b", r"\bseaborn\b", r"\bdata visualization\b", r"\bplotly\b"],
    "ETL": [r"\betl\b", r"\bdata pipeline\b"],
    "Machine Learning": [r"\bmachine learning\b", r"\bml\b"],
    "Deep Learning": [r"\bdeep learning\b", r"\bneural networks?\b"],
    "Scikit-learn": [r"\bscikit[- ]learn\b", r"\bsklearn\b"],
    "TensorFlow": [r"\btensorflow\b", r"\bkeras\b"],
    "PyTorch": [r"\bpytorch\b"],
    "NLP": [r"\bnlp\b", r"\bnatural language processing\b", r"\btf-idf\b", r"\btransformers\b"],
    "Computer Vision": [r"\bcomputer vision\b", r"\bopencv\b"],
    "Networking": [r"\bnetworking\b", r"\btcp/ip\b", r"\bdns\b", r"\bhttp/https\b", r"\bfirewall\b"],
    "Cybersecurity": [r"\bcyber\s*security\b", r"\binformation security\b", r"\binfosec\b"],
    "OWASP": [r"\bowasp\b", r"\bpenetration testing\b", r"\bvulnerability\b"],
    "Cryptography": [r"\bcryptography\b", r"\bencryption\b", r"\btls/ssl\b", r"\bssl\b"],
    "SIEM": [r"\bsiem\b", r"\bsplunk\b", r"\bincident response\b"],
    "Wireshark": [r"\bwireshark\b", r"\bnmap\b", r"\bburp suite\b", r"\bmetasploit\b"],
}

ROLE_PROFILES: Dict[str, Dict[str, List[str]]] = {
    "Frontend Developer": {
        "core": ["HTML", "CSS", "JavaScript", "React", "Git", "REST APIs"],
        "recommended": ["TypeScript", "Next.js", "Tailwind CSS", "Unit Testing", "System Design", "Docker"],
    },
    "Backend Developer": {
        "core": ["Node.js", "Express.js", "REST APIs", "SQL", "MongoDB", "JWT", "Git"],
        "recommended": ["Docker", "AWS", "Redis", "System Design", "Unit Testing", "CI/CD"],
    },
    "Python Developer": {
        "core": ["Python", "OOP", "Data Structures & Algorithms", "SQL", "Git", "REST APIs"],
        "recommended": ["FastAPI", "Django", "Docker", "Unit Testing", "Linux", "AWS"],
    },
    "Data Analyst": {
        "core": ["SQL", "Python", "Excel", "Power BI", "Statistics", "Data Visualization"],
        "recommended": ["Pandas", "NumPy", "Tableau", "ETL", "Git"],
    },
    "Machine Learning": {
        "core": ["Python", "Machine Learning", "Scikit-learn", "Pandas", "NumPy", "Statistics"],
        "recommended": ["Deep Learning", "PyTorch", "TensorFlow", "NLP", "Docker", "AWS", "SQL"],
    },
    "Cybersecurity": {
        "core": ["Networking", "Linux", "Cybersecurity", "OWASP", "Cryptography", "Python"],
        "recommended": ["Wireshark", "SIEM", "Docker", "AWS", "SQL"],
    },
    "Full Stack Developer": {
        "core": ["HTML", "CSS", "JavaScript", "React", "Node.js", "Express.js", "MongoDB", "SQL", "Git"],
        "recommended": ["Docker", "AWS", "System Design", "TypeScript", "CI/CD"],
    },
}


def extract_pdf_text(pdf_bytes: bytes) -> Tuple[str, int]:
    """Extract text from PDF bytes using pypdf."""
    try:
        reader = PdfReader(io.BytesIO(pdf_bytes))
    except Exception as exc:
        raise ValueError(f"Could not parse PDF file: {exc}") from exc

    pages_text: List[str] = []
    for page in reader.pages:
        try:
            txt = page.extract_text() or ""
            if txt.strip():
                pages_text.append(txt)
        except Exception:
            continue

    combined = "\n".join(pages_text).strip()
    if len(combined) < 25:
        raise ValueError(
            "Unable to extract readable text from this PDF. Please upload a text-selectable PDF resume (not a scanned image-only file)."
        )
    return combined, len(reader.pages)


def _extract_skills(text: str) -> List[str]:
    lowered = text.lower()
    found: List[str] = []
    for skill, patterns in SKILL_TAXONOMY.items():
        if any(re.search(pat, lowered, flags=re.IGNORECASE) for pat in patterns):
            found.append(skill)
    return found


def _extract_section_highlights(text: str) -> Tuple[List[str], List[str]]:
    """Extract short bullet/line highlights from Experience and Projects sections."""
    lines = [re.sub(r"\s+", " ", ln).strip(" •-*-\t") for ln in text.splitlines()]
    lines = [ln for ln in lines if len(ln) >= 8]

    experience_headers = ("experience", "work experience", "internship", "internships", "employment")
    project_headers = ("projects", "academic projects", "personal projects", "key projects")
    stop_headers = ("education", "skills", "technical skills", "certifications", "achievements", "summary", "declaration")

    current_section = ""
    exp_items: List[str] = []
    proj_items: List[str] = []

    for line in lines:
        low = line.lower().rstrip(":")
        if len(low) <= 35:
            if any(h == low or low.startswith(h) for h in experience_headers):
                current_section = "experience"
                continue
            if any(h == low or low.startswith(h) for h in project_headers):
                current_section = "projects"
                continue
            if any(h == low or low.startswith(h) for h in stop_headers):
                current_section = ""
                continue

        if current_section == "experience" and len(exp_items) < 4:
            exp_items.append(line[:180])
        elif current_section == "projects" and len(proj_items) < 4:
            proj_items.append(line[:180])

    return exp_items, proj_items


def analyze_resume_text(text: str, target_role: str = "Full Stack Developer") -> Dict[str, Any]:
    """Analyze extracted resume text against target role expectations."""
    role = target_role if target_role in ROLE_PROFILES else "Full Stack Developer"
    profile = ROLE_PROFILES[role]

    extracted_skills = _extract_skills(text)
    extracted_set = set(extracted_skills)

    core_skills = profile["core"]
    recommended_pool = profile["recommended"]

    matched_core = [s for s in core_skills if s in extracted_set]
    missing_core = [s for s in core_skills if s not in extracted_set]
    matched_recommended = [s for s in recommended_pool if s in extracted_set]
    missing_recommended = [s for s in recommended_pool if s not in extracted_set]

    # Combine missing skills prioritizing core gaps first, then key recommended gaps
    missing_skills = missing_core + missing_recommended[:3]
    recommended_skills = (missing_recommended + missing_core)[:6]

    exp_highlights, proj_highlights = _extract_section_highlights(text)

    # Approximate readiness score:
    # 60% core skill coverage + 25% recommended/cloud/tooling breadth + 15% experience/projects structure
    core_ratio = len(matched_core) / max(1, len(core_skills))
    rec_ratio = len(matched_recommended) / max(1, min(4, len(recommended_pool)))
    rec_ratio = min(1.0, rec_ratio)

    section_score = 0.0
    if exp_highlights:
        section_score += 0.5
    if proj_highlights:
        section_score += 0.5
    if not exp_highlights and not proj_highlights and len(text.split()) >= 120:
        section_score = 0.35

    readiness_raw = (core_ratio * 60.0) + (rec_ratio * 25.0) + (section_score * 15.0)
    resume_score = int(round(max(5.0, min(98.0, readiness_raw))))

    recommendations: List[str] = []
    if missing_core:
        recommendations.append(
            f"Build foundational proficiency and add demonstrable work with core {role} skills: {', '.join(missing_core[:4])}."
        )
    if missing_recommended:
        recommendations.append(
            f"Stand out for {role} roles by gaining hands-on exposure to: {', '.join(missing_recommended[:3])}."
        )
    if not proj_highlights:
        recommendations.append(
            "Add a dedicated 'Projects' section highlighting measurable impact, tech stack used, and links to GitHub/demos."
        )
    if not exp_highlights:
        recommendations.append(
            "Include internships, industrial training, or open-source contributions under an 'Experience' section with action verbs."
        )
    if len(extracted_skills) < 5:
        recommendations.append(
            "Ensure technical skills are clearly listed in a dedicated Skills section with standard industry terminology."
        )
    if not recommendations:
        recommendations.append(
            f"Strong skill alignment for {role}! Quantify project outcomes (latency, scale, test coverage) and practice mock interviews in this track."
        )

    return {
        "targetRole": role,
        "resumeScore": resume_score,
        "extractedSkills": extracted_skills,
        "missingSkills": missing_skills,
        "recommendedSkills": recommended_skills,
        "experienceHighlights": exp_highlights,
        "projectHighlights": proj_highlights,
        "recommendations": recommendations,
        "disclaimer": (
            "Approximate skill-match indicator based on PDF text extraction and role keyword comparison; "
            "it does not predict actual recruitment or ATS outcomes."
        ),
    }
