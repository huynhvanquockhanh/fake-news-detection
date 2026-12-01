"""Xây dựng, huấn luyện và so sánh các thuật toán phân loại tin tức giả."""
from pathlib import Path
import time
import joblib
import pandas as pd
from sklearn.calibration import CalibratedClassifierCV
from sklearn.ensemble import RandomForestClassifier
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression, RidgeClassifier
from sklearn.metrics import accuracy_score, f1_score, precision_score, recall_score, roc_auc_score
from sklearn.naive_bayes import MultinomialNB
from sklearn.pipeline import Pipeline
from sklearn.svm import LinearSVC


def get_candidate_models(max_features: int = 25000) -> dict[str, Pipeline]:
    """Khởi tạo danh sách các mô hình ứng viên kèm bộ trích xuất TF-IDF."""
    def make_tfidf():
        return TfidfVectorizer(
            max_features=max_features,
            ngram_range=(1, 2),
            sublinear_tf=True,
            stop_words="english",
        )

    return {
        "LinearSVC (Calibrated)": Pipeline([
            ("tfidf", make_tfidf()),
            ("clf", CalibratedClassifierCV(LinearSVC(random_state=42), cv=3)),
        ]),
        "Logistic Regression": Pipeline([
            ("tfidf", make_tfidf()),
            ("clf", LogisticRegression(max_iter=1000, random_state=42)),
        ]),
        "Ridge Classifier": Pipeline([
            ("tfidf", make_tfidf()),
            ("clf", CalibratedClassifierCV(RidgeClassifier(random_state=42), cv=3)),
        ]),
        "Multinomial Naive Bayes": Pipeline([
            ("tfidf", make_tfidf()),
            ("clf", MultinomialNB(alpha=0.1)),
        ]),
        "Random Forest": Pipeline([
            ("tfidf", make_tfidf()),
            ("clf", RandomForestClassifier(n_estimators=150, n_jobs=-1, random_state=42)),
        ]),
    }


def benchmark_models(
    train_df: pd.DataFrame,
    val_df: pd.DataFrame,
    max_features: int = 25000,
) -> tuple[pd.DataFrame, dict[str, Pipeline]]:
    """Huấn luyện và đo lường toàn diện các mô hình trên tập Validation."""
    candidates = get_candidate_models(max_features=max_features)
    records = []
    trained_models = {}

    X_train, y_train = train_df["content"], train_df["label"]
    X_val, y_val = val_df["content"], val_df["label"]

    for name, pipe in candidates.items():
        t0 = time.perf_counter()
        pipe.fit(X_train, y_train)
        train_time = time.perf_counter() - t0

        preds = pipe.predict(X_val)
        probs = pipe.predict_proba(X_val)[:, 1]

        records.append({
            "Mô hình": name,
            "Accuracy": round(accuracy_score(y_val, preds), 4),
            "Precision": round(precision_score(y_val, preds), 4),
            "Recall": round(recall_score(y_val, preds), 4),
            "F1-Macro": round(f1_score(y_val, preds, average="macro"), 4),
            "ROC-AUC": round(roc_auc_score(y_val, probs), 4),
            "Thời gian train (s)": round(train_time, 2),
        })
        trained_models[name] = pipe

    df_res = pd.DataFrame(records).sort_values(by="F1-Macro", ascending=False).reset_index(drop=True)
    return df_res, trained_models


def save_artifact(obj, path: str | Path) -> None:
    p = Path(path)
    p.parent.mkdir(parents=True, exist_ok=True)
    joblib.dump(obj, p)