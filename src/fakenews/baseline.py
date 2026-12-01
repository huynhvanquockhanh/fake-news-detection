"""Trích xuất đặc trưng TF-IDF và huấn luyện mô hình Baseline."""
from pathlib import Path
import joblib
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, classification_report, f1_score
from sklearn.pipeline import Pipeline
from sklearn.svm import LinearSVC


def build_baseline_pipeline(model_type: str = "logreg", max_features: int = 20000) -> Pipeline:
    """Tạo Pipeline kết hợp TF-IDF (1-2 gram) và bộ phân loại tuyến tính."""
    tfidf = TfidfVectorizer(
        max_features=max_features,
        ngram_range=(1, 2),
        sublinear_tf=True,
        stop_words="english",
    )
    if model_type == "logreg":
        clf = LogisticRegression(max_iter=1000, random_state=42)
    elif model_type == "linearsvc":
        clf = LinearSVC(random_state=42)
    else:
        raise ValueError(f"Không hỗ trợ model_type: {model_type}")

    return Pipeline([("tfidf", tfidf), ("clf", clf)])


def evaluate_model(model: Pipeline, X: pd.Series, y: pd.Series) -> dict:
    """Đánh giá Accuracy, Macro-F1 và báo cáo chi tiết."""
    preds = model.predict(X)
    return {
        "accuracy": accuracy_score(y, preds),
        "f1_macro": f1_score(y, preds, average="macro"),
        "f1_fake": f1_score(y, preds, pos_label=1),
        "report": classification_report(y, preds, target_names=["Tin thật (0)", "Tin giả (1)"]),
        "preds": preds,
    }


def save_model(model: Pipeline, output_path: str | Path) -> None:
    """Lưu mô hình đã huấn luyện xuống đĩa."""
    path = Path(output_path)
    path.parent.mkdir(parents=True, exist_ok=True)
    joblib.dump(model, path)