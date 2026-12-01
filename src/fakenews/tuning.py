"""Tinh chỉnh siêu tham số (GridSearchCV) và đánh giá chống Overfitting (Cross-Validation)."""
import pandas as pd
from sklearn.calibration import CalibratedClassifierCV
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import RidgeClassifier
from sklearn.metrics import accuracy_score, f1_score, roc_auc_score
from sklearn.model_selection import GridSearchCV, StratifiedKFold
from sklearn.pipeline import Pipeline


def tune_ridge_model(
    train_df: pd.DataFrame,
    val_df: pd.DataFrame,
    test_df: pd.DataFrame,
) -> tuple[pd.DataFrame, CalibratedClassifierCV]:
    """So sánh RidgeClassifier trước và sau khi tối ưu bằng 5-fold StratifiedKFold."""
    X_train, y_train = train_df["content"], train_df["label"]
    X_val, y_val = val_df["content"], val_df["label"]
    X_test, y_test = test_df["content"], test_df["label"]

    # 1. Tính TF-IDF một lần duy nhất để GridSearch chạy siêu tốc (~10 giây)
    tfidf = TfidfVectorizer(max_features=35000, ngram_range=(1, 2), sublinear_tf=True, stop_words="english")
    X_train_vec = tfidf.fit_transform(X_train)
    X_val_vec = tfidf.transform(X_val)
    X_test_vec = tfidf.transform(X_test)

    # 2. Mô hình mặc định trước tối ưu (alpha=1.0)
    default_clf = RidgeClassifier(alpha=1.0, random_state=42)
    default_clf.fit(X_train_vec, y_train)
    val_pred_before = default_clf.predict(X_val_vec)
    test_pred_before = default_clf.predict(X_test_vec)

    # 3. Tìm siêu tham số tối ưu cho RidgeClassifier với 5-Fold Cross-Validation
    param_grid = {
        "alpha": [0.05, 0.1, 0.3, 0.5, 1.0, 2.0, 5.0],
        "solver": ["auto", "lsqr"],
    }
    cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
    grid = GridSearchCV(
        estimator=RidgeClassifier(random_state=42),
        param_grid=param_grid,
        scoring="f1_macro",
        cv=cv,
        n_jobs=1,
    )
    grid.fit(X_train_vec, y_train)

    best_clf = grid.best_estimator_
    val_pred_after = best_clf.predict(X_val_vec)
    test_pred_after = best_clf.predict(X_test_vec)

    # 4. Đóng gói Pipeline hoàn chỉnh (TF-IDF + Ridge tối ưu + Calibrated) để dùng cho Web Demo
    full_pipe = Pipeline([
        ("tfidf", tfidf),
        ("clf", RidgeClassifier(**grid.best_params_, random_state=42)),
    ])
    final_calibrated_model = CalibratedClassifierCV(full_pipe, cv=3)
    final_calibrated_model.fit(X_train, y_train)
    test_probs_after = final_calibrated_model.predict_proba(X_test)[:, 1]

    summary_df = pd.DataFrame([
        {
            "Phiên bản mô hình": "Trước tối ưu (Mặc định: alpha=1.0)",
            "F1-Macro (5-Fold CV)": "-",
            "Accuracy (Val)": round(accuracy_score(y_val, val_pred_before), 4),
            "F1-Macro (Val)": round(f1_score(y_val, val_pred_before, average="macro"), 4),
            "Accuracy (Test)": round(accuracy_score(y_test, test_pred_before), 4),
            "F1-Macro (Test)": round(f1_score(y_test, test_pred_before, average="macro"), 4),
        },
        {
            "Phiên bản mô hình": f"Sau tối ưu ({grid.best_params_})",
            "F1-Macro (5-Fold CV)": round(grid.best_score_, 4),
            "Accuracy (Val)": round(accuracy_score(y_val, val_pred_after), 4),
            "F1-Macro (Val)": round(f1_score(y_val, val_pred_after, average="macro"), 4),
            "Accuracy (Test)": round(accuracy_score(y_test, test_pred_after), 4),
            "F1-Macro (Test)": round(f1_score(y_test, test_pred_after, average="macro"), 4),
        },
    ])

    print(f"Tham số tối ưu tìm được: {grid.best_params_}")
    print(f"ROC-AUC trên tập Test (sau tối ưu): {roc_auc_score(y_test, test_probs_after):.4f}")
    return summary_df, final_calibrated_model