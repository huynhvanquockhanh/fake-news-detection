"""Nạp, làm sạch và chia dữ liệu ISOT (G2.2)."""
from pathlib import Path

import pandas as pd
from sklearn.model_selection import train_test_split

from .preprocess import clean_text, preprocess

LABEL_NAMES = {0: "Tin thật", 1: "Tin giả"}
OUTPUT_COLUMNS = ["id", "title", "text", "content", "label", "n_words"]


def load_isot(root) -> pd.DataFrame:
    """Đọc True.csv và Fake.csv, gắn nhãn (0 = tin thật, 1 = tin giả) và mã dòng gốc `id`."""
    root = Path(root)
    true_df = pd.read_csv(root / "True.csv")
    true_df["label"] = 0
    fake_df = pd.read_csv(root / "Fake.csv")
    fake_df["label"] = 1
    df = pd.concat([true_df, fake_df], ignore_index=True)
    df.insert(0, "id", range(len(df)))
    return df


def _by_label(df: pd.DataFrame) -> tuple[int, int]:
    counts = df["label"].value_counts()
    return int(counts.get(0, 0)), int(counts.get(1, 0))


def clean_dataset(df: pd.DataFrame, min_words: int = 20):
    """Làm sạch dữ liệu. Trả về (dữ liệu sạch, bảng báo cáo từng bước).

    Các bước:
      1. Làm sạch văn bản (HTML, link, Unicode) và bỏ tiền tố hãng tin.
      2. Loại bài có phần nội dung dưới `min_words` từ (gồm cả bài rỗng).
      3. Loại mọi bản của nội dung xuất hiện ở cả hai lớp (nhãn mâu thuẫn).
      4. Loại bài trùng nội dung, giữ bản đầu tiên.
    Cột `subject` và `date` bị bỏ vì làm lộ nhãn.
    """
    out = df.copy()
    out["title"] = out["title"].map(clean_text)
    out["text"] = out["text"].map(preprocess)
    out["n_words"] = out["text"].str.split().str.len().fillna(0).astype(int)

    t0, f0 = _by_label(out)
    rows = [{"Bước": "Ban đầu", "Loại (tin thật)": 0, "Loại (tin giả)": 0,
             "Còn lại (tin thật)": t0, "Còn lại (tin giả)": f0, "Tổng còn lại": len(out)}]

    def apply(frame, keep, name):
        removed = frame[~keep]
        kept = frame[keep]
        rt, rf = _by_label(removed)
        kt, kf = _by_label(kept)
        rows.append({"Bước": name, "Loại (tin thật)": rt, "Loại (tin giả)": rf,
                     "Còn lại (tin thật)": kt, "Còn lại (tin giả)": kf, "Tổng còn lại": len(kept)})
        return kept

    out = apply(out, out["n_words"] >= min_words, f"Loại bài dưới {min_words} từ")
    n_labels = out.groupby("text")["label"].transform("nunique")
    out = apply(out, n_labels == 1, "Loại nội dung xuất hiện ở cả hai lớp")
    out = apply(out, ~out.duplicated("text", keep="first"), "Loại bài trùng nội dung")

    out["content"] = (out["title"] + ". " + out["text"]).str.strip()
    out = out[OUTPUT_COLUMNS].reset_index(drop=True)
    return out, pd.DataFrame(rows)


def split_dataset(df: pd.DataFrame, val_size: float = 0.15, test_size: float = 0.15, seed: int = 42):
    """Chia train/validation/test ngẫu nhiên, giữ tỷ lệ nhãn đều ở cả ba phần."""
    train_val, test = train_test_split(df, test_size=test_size, stratify=df["label"], random_state=seed)
    rel_val = val_size / (1 - test_size)
    train, val = train_test_split(train_val, test_size=rel_val, stratify=train_val["label"], random_state=seed)
    return train.reset_index(drop=True), val.reset_index(drop=True), test.reset_index(drop=True)


def save_splits(train, val, test, out_dir) -> list[Path]:
    out_dir = Path(out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    paths = []
    for name, part in (("train", train), ("val", val), ("test", test)):
        path = out_dir / f"{name}.csv"
        part.to_csv(path, index=False)
        paths.append(path)
    return paths
