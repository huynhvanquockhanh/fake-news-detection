"""Serve the original HTML/CSS frontend and the existing news classifier API."""
from datetime import datetime
from functools import lru_cache
from pathlib import Path
import re
import sys

import joblib
import numpy as np
import pandas as pd
from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse
from pydantic import BaseModel, Field
import uvicorn

ROOT_DIR = Path(__file__).resolve().parent
FRONTEND_DIR = ROOT_DIR / "frontend"
MODEL_PATH = ROOT_DIR / "models" / "best_model_final.joblib"
sys.path.append(str(ROOT_DIR / "src"))
from fakenews.preprocess import preprocess  # noqa: E402

app = FastAPI(title="Veritas AI", docs_url=None, redoc_url=None)


class ArticleRequest(BaseModel):
    text: str = Field(default="", max_length=100_000)
    url: str = Field(default="", max_length=2_000)
    topic: str = Field(default="Khác", max_length=80)
    threshold: float = Field(default=0.5, ge=0.3, le=0.8)


@lru_cache(maxsize=1)
def load_model():
    if not MODEL_PATH.exists():
        raise FileNotFoundError(f"Không tìm thấy mô hình: {MODEL_PATH}")
    return joblib.load(MODEL_PATH)


def explain_terms(model, cleaned_text: str) -> pd.DataFrame:
    """Tính các n-gram đóng góp nhiều nhất theo cùng phương pháp của ứng dụng."""
    try:
        calibrated = model.calibrated_classifiers_[0]
        base = getattr(calibrated, "estimator", None) or getattr(calibrated, "base_estimator", None)
        tfidf = base.named_steps["tfidf"]
        classifier = base.named_steps["clf"]
    except Exception:
        return pd.DataFrame(columns=["term", "score"])

    vector = tfidf.transform([cleaned_text])
    names = np.array(tfidf.get_feature_names_out())
    indices = vector.nonzero()[1]
    if not len(indices):
        return pd.DataFrame(columns=["term", "score"])
    scores = vector.toarray()[0, indices] * classifier.coef_.ravel()[indices]
    terms = pd.DataFrame({"term": names[indices], "score": scores})
    terms["abs"] = terms["score"].abs()
    return terms.sort_values("abs", ascending=False).drop(columns="abs").reset_index(drop=True)


@app.get("/", include_in_schema=False)
def home():
    return FileResponse(FRONTEND_DIR / "code.html", media_type="text/html; charset=utf-8")


@app.get("/component.js", include_in_schema=False)
def frontend_script():
    return FileResponse(FRONTEND_DIR / "component.js", media_type="text/javascript; charset=utf-8")


@app.get("/shared.js", include_in_schema=False)
def shared_script():
    return FileResponse(FRONTEND_DIR / "shared.js", media_type="text/javascript; charset=utf-8")


@app.get("/shared.css", include_in_schema=False)
def shared_styles():
    return FileResponse(FRONTEND_DIR / "shared.css", media_type="text/css; charset=utf-8")


@app.get("/three_scene.js", include_in_schema=False)
def three_scene_script():
    return FileResponse(FRONTEND_DIR / "three_scene.js", media_type="text/javascript; charset=utf-8")


@app.get("/health")
def health():
    return {"status": "ok", "model_exists": MODEL_PATH.exists()}


@app.post("/api/analyze")
def analyze_article(request: ArticleRequest):
    raw = request.text.strip()
    cleaned = preprocess(raw)
    if len(cleaned.split()) < 5:
        if request.url and not raw:
            detail = "Ứng dụng chưa tự tải nội dung từ liên kết. Hãy dán bài viết vào ô nội dung."
        else:
            detail = "Vui lòng nhập ít nhất 5 từ tiếng Anh để mô hình có thể phân tích."
        raise HTTPException(status_code=422, detail=detail)

    try:
        model = load_model()
        probabilities = model.predict_proba([cleaned])[0]
        p_real, p_fake = float(probabilities[0]), float(probabilities[1])
        terms = explain_terms(model, cleaned)
    except FileNotFoundError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc

    is_fake = p_fake >= request.threshold
    confidence = p_fake if is_fake else 1 - p_fake
    evidence = []
    for row in terms.head(8).itertuples():
        term = str(row.term)
        pattern = re.compile(r"(?<!\w)" + re.escape(term) + r"(?!\w)", re.IGNORECASE)
        evidence.append({
            "term": term,
            "score": round(float(row.score), 5),
            "direction": "fake" if row.score > 0 else "real" if row.score < 0 else "neutral",
            "matches": [{"start": match.start(), "end": match.end()} for match in pattern.finditer(raw)],
        })
    return {
        "time": datetime.now().astimezone().strftime("%d/%m/%Y %H:%M:%S"),
        "label": "TIN GIẢ" if is_fake else "TIN THẬT",
        "confidence": round(confidence * 100, 1),
        "p_real": round(p_real * 100, 1),
        "p_fake": round(p_fake * 100, 1),
        "text": raw,
        "url": request.url,
        "topic": request.topic,
        "terms": [
            {"term": str(row.term), "score": round(float(row.score), 5)}
            for row in terms.head(8).itertuples()
        ],
        "evidence": evidence,
    }


if __name__ == "__main__":
    uvicorn.run("app:app", host="127.0.0.1", port=8504, reload=False)
