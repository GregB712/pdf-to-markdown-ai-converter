import re
from collections import Counter
from typing import Dict, List, Tuple

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI(title="Markdown Cleaning API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class CleanRequest(BaseModel):
    markdown: str


class CleanResponse(BaseModel):
    cleaned: str
    removed: Dict[str, int]


PAGE_PATTERNS = [
    re.compile(r"^\s*page\s+\d+(\s+of\s+\d+)?\s*$", re.IGNORECASE),
    re.compile(r"^\s*\d+\s*/\s*\d+\s*$"),
    re.compile(r"^\s*-\s*\d+\s*-\s*$"),
]

DELETE_PATTERNS = [
    re.compile(r"^\s*copyright\s*.*$", re.IGNORECASE),
    re.compile(r"^\s*©\s*.*$"),
    re.compile(r"^\s*all\s+rights\s+reserved\s*.*$", re.IGNORECASE),
    re.compile(r"^\s*doi\s*:\s*\S+.*$", re.IGNORECASE),
    re.compile(r"^\s*issn\s*:\s*\S+.*$", re.IGNORECASE),
    re.compile(r"^\s*isbn\s*:\s*\S+.*$", re.IGNORECASE),
    re.compile(r"^\s*edited\s+by\s*.*$", re.IGNORECASE),
    re.compile(r"^\s*editor\s*:\s*.*$", re.IGNORECASE),
    re.compile(r"^\s*published\s+by\s*.*$", re.IGNORECASE),
    re.compile(r"^\s*www\.\S+\s*$", re.IGNORECASE),
    re.compile(r"^\s*https?://\S+\s*$", re.IGNORECASE),
]

NOISE_LINE_PATTERNS = [
    re.compile(r"^\s*table\s+of\s+contents\s*$", re.IGNORECASE),
    re.compile(r"^\s*contents\s*$", re.IGNORECASE),
    re.compile(r"^\s*index\s*$", re.IGNORECASE),
    re.compile(r"^\s*references\s*$", re.IGNORECASE),
]


def normalize_line(line: str) -> str:
    return re.sub(r"\s+", " ", line.strip())


def stage1_structural_stripping(lines: List[str]) -> Tuple[List[str], int]:
    normalized = [normalize_line(l) for l in lines if normalize_line(l)]
    counts = Counter(normalized)
    repeated = {l for l, c in counts.items() if c >= 3 and len(l) <= 80}

    cleaned = []
    removed = 0
    for line in lines:
        norm = normalize_line(line)
        if not norm:
            cleaned.append(line)
            continue
        if norm in repeated:
            removed += 1
            continue
        if any(p.match(norm) for p in PAGE_PATTERNS):
            removed += 1
            continue
        cleaned.append(line)
    return cleaned, removed


def stage2_pattern_deletion(lines: List[str]) -> Tuple[List[str], int]:
    cleaned = []
    removed = 0
    for line in lines:
        norm = normalize_line(line)
        if any(p.match(norm) for p in DELETE_PATTERNS):
            removed += 1
            continue
        if any(p.match(norm) for p in NOISE_LINE_PATTERNS):
            removed += 1
            continue
        cleaned.append(line)
    return cleaned, removed


def _is_low_signal(line: str) -> bool:
    if not line.strip():
        return False
    stripped = line.strip()
    alpha = sum(ch.isalpha() for ch in stripped)
    digits = sum(ch.isdigit() for ch in stripped)
    total = len(stripped)
    if total <= 3:
        return True
    if alpha / max(total, 1) < 0.3 and digits / max(total, 1) > 0.3:
        return True
    if re.fullmatch(r"[-–—=]{3,}", stripped):
        return True
    if re.fullmatch(r"[•\-\*\s]{1,3}", stripped):
        return True
    return False


def stage3_semantic_pruning(lines: List[str]) -> Tuple[List[str], int]:
    cleaned = []
    removed = 0
    for line in lines:
        if _is_low_signal(line):
            removed += 1
            continue
        cleaned.append(line)
    return cleaned, removed


def stage4_formatting_normalization(lines: List[str]) -> Tuple[List[str], int]:
    cleaned = []
    removed = 0
    blank_count = 0
    for line in lines:
        trimmed = line.rstrip()
        if not trimmed:
            blank_count += 1
            if blank_count > 1:
                removed += 1
                continue
            cleaned.append("")
            continue
        blank_count = 0
        cleaned.append(trimmed)
    return cleaned, removed


def clean_markdown(md: str) -> Tuple[str, Dict[str, int]]:
    lines = md.splitlines()
    removed_stats: Dict[str, int] = {}

    lines, removed = stage1_structural_stripping(lines)
    removed_stats["stage1_structural_stripping"] = removed

    lines, removed = stage2_pattern_deletion(lines)
    removed_stats["stage2_pattern_deletion"] = removed

    lines, removed = stage3_semantic_pruning(lines)
    removed_stats["stage3_semantic_pruning"] = removed

    lines, removed = stage4_formatting_normalization(lines)
    removed_stats["stage4_formatting_normalization"] = removed

    return "\n".join(lines).strip() + "\n", removed_stats


@app.post("/clean", response_model=CleanResponse)
def clean_endpoint(payload: CleanRequest) -> CleanResponse:
    cleaned, removed = clean_markdown(payload.markdown or "")
    return CleanResponse(cleaned=cleaned, removed=removed)


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host="127.0.0.1", port=8001)
