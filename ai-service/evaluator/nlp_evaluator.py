"""NLP-based interview answer evaluation engine for InterviewAI."""

from __future__ import annotations

import os
import re
from dataclasses import dataclass
from typing import Any, Dict, List, Optional

from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

STOP_WORDS = {
    "a", "an", "the", "is", "are", "was", "were", "be", "been", "being",
    "have", "has", "had", "do", "does", "did", "will", "would", "could",
    "should", "may", "might", "can", "to", "of", "in", "for", "on", "with",
    "at", "by", "from", "as", "into", "through", "during", "before", "after",
    "above", "below", "between", "and", "or", "but", "if", "then", "than",
    "so", "that", "this", "these", "those", "it", "its", "they", "their",
    "them", "we", "our", "you", "your", "i", "me", "my", "which", "what",
    "who", "whom", "when", "where", "why", "how", "also", "used", "use",
    "using", "such", "more", "most", "other", "some", "each", "only", "both",
    "same", "different", "between", "while", "whereas", "because", "since",
}

CONCEPT_SYNONYMS: Dict[str, List[str]] = {
    "block scope": ["block-scoped", "block scoped", "curly braces", "block level"],
    "function scope": ["function-scoped", "function scoped", "functional scope"],
    "temporal dead zone": ["tdz", "before initialization", "referenceerror before declaration"],
    "hoisting": ["hoisted", "moved to top", "lifted to top"],
    "reassignment": ["reassign", "reassigned", "reassigning", "cannot change value", "mutable binding", "immutable binding"],
    "redeclaration": ["redeclare", "redeclared", "redeclaring", "declared again"],
    "const immutable binding": ["constant reference", "constants", "constant", "fixed reference", "cannot be reassigned"],
    "screen reader": ["screen readers", "assistive technology", "assistive technologies", "nvda", "voiceover"],
    "accessibility": ["accessible", "a11y", "aria", "wcag"],
    "seo": ["search engine", "crawlers", "indexing", "search engines"],
    "one-dimensional": ["1d", "single axis", "row or column", "one axis"],
    "two-dimensional": ["2d", "both rows and columns", "rows and columns", "two axes"],
    "event bubbling": ["bubble", "bubbles", "bubbling", "propagate up", "propagation"],
    "lexical scope": ["outer scope", "enclosing scope", "remember outer variables"],
    "microtask queue": ["microtasks", "microtask", "promise queue"],
    "macrotask": ["macrotasks", "task queue", "callback queue", "settimeout"],
    "virtual dom": ["vdom", "in-memory dom", "virtual tree"],
    "reconciliation": ["diffing", "diff", "reconcile"],
    "httponly": ["http-only", "http only", "not accessible via javascript"],
    "xss": ["cross-site scripting", "cross site scripting", "script injection"],
    "csrf": ["cross-site request forgery", "cross site request forgery"],
    "non-blocking i/o": ["non blocking", "async i/o", "asynchronous i/o", "event-driven"],
    "worker threads": ["worker_threads", "worker thread", "offload cpu"],
    "stateless": ["no server session", "self-contained", "no session state"],
    "salt": ["salted", "salting", "random salt"],
    "work factor": ["cost factor", "rounds", "computationally expensive", "slow hash"],
    "parameterized queries": ["prepared statements", "prepared statement", "bind parameters", "placeholders"],
    "o(1) average": ["constant time", "o(1)", "hash table lookup"],
    "lazy evaluation": ["lazily", "one at a time", "on demand", "yield"],
    "precision": ["false positives", "false positive"],
    "recall": ["false negatives", "false negative", "sensitivity"],
    "f1-score": ["f1", "f1 score", "harmonic mean"],
    "regularization": ["l1", "l2", "lasso", "ridge", "penalty"],
    "overfitting": ["overfit", "memorizes training", "high variance"],
    "underfitting": ["underfit", "too simple", "high bias"],
    "confidentiality": ["privacy", "unauthorized access", "encryption"],
    "integrity": ["tampering", "tampered", "checksum", "hash"],
    "availability": ["uptime", "ddos", "redundancy"],
    "least privilege": ["minimal permissions", "minimum required permissions", "minimal access"],
}

EXAMPLE_MARKERS = (
    "for example", "e.g.", "such as", "like ", "consider ", "suppose ", "real-world", "scenario"
)
CONTRAST_STRUCTURE_MARKERS = (
    "whereas", "however", "while", "unlike", "compared to", "on the other hand",
    "in contrast", "therefore", "because", "additionally", "furthermore", "first", "second"
)


def _clean_text(text: str) -> str:
    text = (text or "").strip()
    text = re.sub(r"<[^>]+>", " ", text)
    text = re.sub(r"\s+", " ", text)
    return text


def _stem_token(token: str) -> str:
    for suffix in ("ingly", "edly", "ation", "tion", "ment", "ness", "ing", "ied", "ies", "ed", "es", "s"):
        if len(token) > len(suffix) + 3 and token.endswith(suffix):
            return token[: -len(suffix)]
    return token


def _tokenize(text: str) -> List[str]:
    raw_tokens = re.findall(r"[a-zA-Z0-9_+#.-]+", text.lower())
    return [t.strip(".-") for t in raw_tokens if len(t.strip(".-")) >= 2]


def _content_tokens(text: str) -> List[str]:
    return [t for t in _tokenize(text) if t not in STOP_WORDS]


def _format_concept_label(concept: str) -> str:
    words = concept.strip().split()
    formatted = []
    upper_terms = {"ai", "ml", "dl", "nlp", "sql", "nosql", "xss", "csrf", "idor", "api", "jwt", "tls", "https", "tcp", "syn", "ack", "gil", "mro", "lcp", "cls", "inp", "dom", "tdz", "acid", "cte", "dax", "iqr", "cia", "seo"}
    for w in words:
        if w.lower() in upper_terms:
            formatted.append(w.upper())
        else:
            formatted.append(w.capitalize())
    return " ".join(formatted)


def _concept_matches(answer_lower: str, answer_stems: set[str], concept: str) -> bool:
    c_lower = concept.lower().strip()
    if not c_lower:
        return False

    # Direct substring or normalized phrase match
    if c_lower in answer_lower:
        return True

    # Check curated synonyms
    for syn in CONCEPT_SYNONYMS.get(c_lower, []):
        if syn in answer_lower:
            return True

    # Token/stem overlap for multi-word concept phrases
    c_tokens = [t for t in _tokenize(c_lower) if t not in STOP_WORDS]
    if not c_tokens:
        return False

    c_stems = [_stem_token(t) for t in c_tokens]
    matched_count = sum(
        1 for tok, stem in zip(c_tokens, c_stems)
        if tok in answer_lower or stem in answer_stems
    )
    if len(c_tokens) == 1:
        return matched_count == 1
    if len(c_tokens) == 2:
        return matched_count >= 2 or (matched_count == 1 and any(len(t) >= 6 for t in c_tokens if _stem_token(t) in answer_stems))
    return (matched_count / len(c_tokens)) >= 0.65


@dataclass
class EvaluationRequest:
    questionText: str
    candidateAnswer: str
    sampleAnswer: str = ""
    evaluationKeywords: Optional[List[str]] = None
    category: str = ""
    subtopic: str = ""
    difficulty: str = "Intermediate"


class LocalNLPEvaluator:
    """
    Transparent local NLP evaluation pipeline using:
    - Text normalization & stem-aware concept matching
    - TF-IDF (1-2 gram) cosine similarity via scikit-learn
    - Completeness & structural clarity heuristics
    - Question-echo & gibberish safeguards
    """

    def evaluate(self, payload: EvaluationRequest) -> Dict[str, Any]:
        question = _clean_text(payload.questionText)
        answer = _clean_text(payload.candidateAnswer)
        sample = _clean_text(payload.sampleAnswer)
        keywords = [k.strip() for k in (payload.evaluationKeywords or []) if k and k.strip()]

        if not answer:
            return self._build_empty_response(keywords, sample)

        ans_lower = answer.lower()
        ans_tokens = _tokenize(answer)
        ans_content = _content_tokens(answer)
        ans_stems = {_stem_token(t) for t in ans_content}

        # Guard against extremely short / non-substantive / repetitive noise
        unique_ratio = len(set(ans_content)) / max(1, len(ans_content))
        if len(ans_content) < 3 or (len(ans_content) >= 6 and unique_ratio < 0.3):
            return {
                "score": 10,
                "accuracy": "Needs Improvement",
                "conceptualAccuracy": 10,
                "correctConcepts": [],
                "missingConcepts": [_format_concept_label(k) for k in keywords],
                "weakAreas": [payload.subtopic or "Core Explanation", "Answer Depth"],
                "strengths": [],
                "suggestions": [
                    "Provide a complete technical explanation instead of a few words or filler text.",
                    *(
                        [f"Cover key concepts such as: {', '.join(keywords[:4])}."]
                        if keywords
                        else ["Explain the core definition, key mechanism, and a practical example."]
                    ),
                ],
                "remarks": (
                    "Your response is too brief or lacks meaningful technical detail for an accurate assessment. "
                    "Expand on the core principles and provide concrete examples."
                ),
                "sampleAnswer": sample,
                "evaluationMeta": {
                    "method": "local_nlp_tfidf_concept_matcher",
                    "disclaimer": (
                        "Approximate NLP evaluation using concept coverage, TF-IDF cosine similarity, and completeness; "
                        "intended as study guidance."
                    ),
                    "keywordCoverage": 0.0,
                    "semanticSimilarity": 0.0,
                    "completeness": 10.0,
                },
            }

        # Check if user mostly echoed the question text
        q_content = set(_content_tokens(question))
        non_echo_tokens = [t for t in ans_content if t not in q_content]
        echo_penalty = 0.0
        if len(ans_content) > 0 and (len(non_echo_tokens) / len(ans_content)) < 0.35:
            echo_penalty = 25.0

        # 1. Concept coverage
        matched_keywords: List[str] = []
        missing_keywords: List[str] = []
        for kw in keywords:
            if _concept_matches(ans_lower, ans_stems, kw):
                matched_keywords.append(kw)
            else:
                missing_keywords.append(kw)

        if keywords:
            raw_coverage = (len(matched_keywords) / len(keywords)) * 100.0
            # Concave credit curve: hitting 3/7 core concepts accurately (~43% raw) reflects ~58% concept coverage
            keyword_coverage = ((len(matched_keywords) / len(keywords)) ** 0.72) * 100.0
        else:
            raw_coverage = 50.0
            keyword_coverage = 50.0

        # 2. TF-IDF cosine similarity against sample answer
        tfidf_sim = 0.0
        if sample:
            try:
                vectorizer = TfidfVectorizer(
                    ngram_range=(1, 2),
                    stop_words="english",
                    sublinear_tf=True,
                )
                matrix = vectorizer.fit_transform([sample, answer])
                tfidf_sim = float(cosine_similarity(matrix[0:1], matrix[1:2])[0][0]) * 100.0
            except ValueError:
                tfidf_sim = 0.0

        # Also measure stemmed recall and precision against sample + keyword vocabulary
        expected_vocab_stems = {_stem_token(t) for t in _content_tokens(sample + " " + " ".join(keywords))}
        stem_recall = 0.0
        stem_precision = 0.0
        if expected_vocab_stems and ans_stems:
            overlap = len(ans_stems & expected_vocab_stems)
            stem_recall = (overlap / len(expected_vocab_stems)) * 100.0
            stem_precision = (overlap / len(ans_stems)) * 100.0

        semantic_score = min(100.0, (tfidf_sim * 0.50) + (stem_recall * 0.25) + (stem_precision * 0.25))
        calibrated_semantic = min(100.0, semantic_score * 1.35)

        # 3. Completeness & structural clarity
        word_count = len(ans_tokens)
        sentence_count = max(1, len([s for s in re.split(r"[.!?]+", answer) if s.strip()]))
        clause_count = max(sentence_count, len([c for c in re.split(r"[,;]+", answer) if c.strip()]))
        has_examples = any(m in ans_lower for m in EXAMPLE_MARKERS)
        has_structure = (
            any(m in ans_lower for m in CONTRAST_STRUCTURE_MARKERS)
            or sentence_count >= 2
            or clause_count >= 3
        )

        if word_count >= 40:
            length_score = 100.0
        elif word_count >= 22:
            length_score = 88.0
        elif word_count >= 14:
            length_score = 76.0
        elif word_count >= 8:
            length_score = 55.0
        else:
            length_score = 25.0

        clarity_bonus = 0.0
        if has_structure:
            clarity_bonus += 60.0
        if has_examples:
            clarity_bonus += 40.0
        clarity_score = min(100.0, clarity_bonus if word_count >= 10 else clarity_bonus * 0.5)

        # Conceptual accuracy balances concept coverage and semantic relevance
        conceptual_accuracy = round(
            max(0.0, min(100.0, (keyword_coverage * 0.62) + (calibrated_semantic * 0.38) - echo_penalty))
        )

        # Overall score weighted formula
        raw_score = (
            (keyword_coverage * 0.50)
            + (calibrated_semantic * 0.25)
            + (length_score * 0.15)
            + (clarity_score * 0.10)
            - echo_penalty
        )

        # Cap low-coverage answers so long off-topic paragraphs cannot game the score
        if keywords and len(matched_keywords) == 0 and calibrated_semantic < 25:
            raw_score = min(raw_score, 22.0)
        elif keywords and (len(matched_keywords) / len(keywords)) <= 0.25 and calibrated_semantic < 45:
            raw_score = min(raw_score, 52.0)

        final_score = int(round(max(0.0, min(100.0, raw_score))))
        _ = raw_coverage

        if final_score >= 85:
            accuracy_label = "Excellent"
        elif final_score >= 70:
            accuracy_label = "Good"
        elif final_score >= 45:
            accuracy_label = "Moderate"
        else:
            accuracy_label = "Needs Improvement"

        # Build human-readable strengths
        strengths: List[str] = []
        if matched_keywords:
            strengths.append(
                f"Identified key concept(s): {', '.join(_format_concept_label(k) for k in matched_keywords[:4])}."
            )
        if has_structure and word_count >= 12:
            strengths.append("Clear and well-structured explanation.")
        if has_examples:
            strengths.append("Included practical examples or concrete use cases.")
        if calibrated_semantic >= 55:
            strengths.append("Strong alignment with the technical terminology of the expected answer.")
        if not strengths and final_score >= 30:
            strengths.append("Attempted to address the core topic directly.")

        # Build weak areas & actionable suggestions
        weak_areas: List[str] = []
        suggestions: List[str] = []

        if missing_keywords:
            weak_areas.extend(_format_concept_label(k) for k in missing_keywords[:4])
            for mk in missing_keywords[:3]:
                suggestions.append(f"Mention and explain '{mk}' in your response.")

        if not has_examples:
            weak_areas.append("Practical Examples")
            suggestions.append("Add a brief real-world example or code/use-case illustration.")

        if word_count < 22:
            weak_areas.append("Explanation Depth")
            suggestions.append("Elaborate slightly more on why or how the mechanism works under the hood.")

        if echo_penalty > 0:
            suggestions.insert(0, "Avoid repeating the prompt wording; focus on explaining the technical solution.")

        if not suggestions:
            suggestions.append("Great coverage—continue practicing edge cases and trade-offs for senior-level polish.")

        # Build narrative remarks
        if final_score >= 85:
            remarks = (
                f"Strong response! You covered {len(matched_keywords)} of {max(1, len(keywords))} core concepts "
                f"with clear structure and solid technical accuracy."
            )
        elif final_score >= 70:
            top_missing = ", ".join(missing_keywords[:2]) if missing_keywords else "edge cases"
            remarks = (
                f"Good answer! You accurately explained core concepts ({', '.join(matched_keywords[:3]) or 'main idea'}). "
                f"You can raise your score further by adding details on {top_missing} and including a practical example."
            )
        elif final_score >= 45:
            remarks = (
                f"Partial answer. You touched on some relevant ideas, but key concepts "
                f"({', '.join(missing_keywords[:3]) or 'core principles'}) are missing or under-explained."
            )
        else:
            remarks = (
                "Your answer misses several core technical concepts expected for this question. "
                "Review the recommended answer below and practice explaining the key terms step by step."
            )

        return {
            "score": final_score,
            "accuracy": accuracy_label,
            "conceptualAccuracy": int(conceptual_accuracy),
            "correctConcepts": [_format_concept_label(k) for k in matched_keywords],
            "missingConcepts": [_format_concept_label(k) for k in missing_keywords],
            "weakAreas": list(dict.fromkeys(weak_areas))[:5],
            "strengths": strengths[:5],
            "suggestions": suggestions[:5],
            "remarks": remarks,
            "sampleAnswer": sample,
            "evaluationMeta": {
                "method": "local_nlp_tfidf_concept_matcher",
                "disclaimer": (
                    "Approximate NLP evaluation combining concept coverage, TF-IDF cosine similarity, and completeness; "
                    "intended as interview practice guidance."
                ),
                "keywordCoverage": round(keyword_coverage, 1),
                "semanticSimilarity": round(calibrated_semantic, 1),
                "completeness": round(length_score, 1),
            },
        }

    def _build_empty_response(self, keywords: List[str], sample: str) -> Dict[str, Any]:
        return {
            "score": 0,
            "accuracy": "Needs Improvement",
            "conceptualAccuracy": 0,
            "correctConcepts": [],
            "missingConcepts": [_format_concept_label(k) for k in keywords],
            "weakAreas": ["No Answer Provided"],
            "strengths": [],
            "suggestions": [
                "Write a structured response before submitting or before the timer expires.",
                *(
                    [f"Address key points: {', '.join(keywords[:4])}."]
                    if keywords
                    else []
                ),
            ],
            "remarks": "No answer was submitted for this question. Review the sample answer to prepare for next time.",
            "sampleAnswer": sample,
            "evaluationMeta": {
                "method": "local_nlp_tfidf_concept_matcher",
                "disclaimer": "Approximate NLP evaluation; no response text was provided.",
                "keywordCoverage": 0.0,
                "semanticSimilarity": 0.0,
                "completeness": 0.0,
            },
        }


def get_evaluator() -> LocalNLPEvaluator:
    """
    Factory returning the active evaluator.
    Can be extended cleanly when AI_PROVIDER=gemini or openai with API keys configured.
    """
    _ = os.getenv("AI_PROVIDER", "local_nlp")
    return LocalNLPEvaluator()
