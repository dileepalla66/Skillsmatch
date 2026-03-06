"""
embedder.py — Generate sentence embeddings using MiniLM (local, CPU-friendly).

Model: all-MiniLM-L6-v2 (~80MB, no internet needed after first download)
"""
from sentence_transformers import SentenceTransformer
import numpy as np

# Loaded once at startup — singleton pattern
_model = None


def get_model() -> SentenceTransformer:
    global _model
    if _model is None:
        print("⏳ Loading MiniLM model (first time may take ~30s)...")
        # ⚠️ MODIFY: Change model name here if you want a different embedding model
        _model = SentenceTransformer("all-MiniLM-L6-v2")
        print("✅ MiniLM model loaded.")
    return _model


def embed_text(text: str) -> list[float]:
    """
    Convert text to a normalized embedding vector.
    Returns a Python list of floats (for JSON/DB storage).
    """
    model = get_model()
    vector = model.encode(text, normalize_embeddings=True)
    return vector.tolist()


def embed_skills_list(skills: list[str]) -> list[float]:
    """Embed a list of skills joined as a sentence."""
    if not skills:
        return embed_text("")
    text = ", ".join(skills)
    return embed_text(text)