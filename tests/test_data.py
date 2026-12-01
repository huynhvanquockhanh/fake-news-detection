import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "src"))

import pandas as pd

from fakenews.data import clean_dataset, split_dataset


def _row(i, text, label, title="Tiêu đề", subject="x", date="Jan 1, 2017"):
    return {"id": i, "title": title, "text": text, "subject": subject, "date": date, "label": label}


def _df(rows):
    return pd.DataFrame(rows)


def test_short_and_empty_articles_removed():
    df = _df([_row(0, "một hai ba bốn năm", 0), _row(1, "ngắn quá", 1), _row(2, "", 1)])
    clean, report = clean_dataset(df, min_words=3)
    assert list(clean["id"]) == [0]
    assert report.iloc[1]["Loại (tin giả)"] == 2


def test_duplicates_keep_first():
    df = _df([_row(0, "a b c d e", 1), _row(1, "a b c d e", 1), _row(2, "f g h i j", 1)])
    clean, _ = clean_dataset(df, min_words=3)
    assert list(clean["id"]) == [0, 2]


def test_conflicting_labels_removed_entirely():
    df = _df([_row(0, "a b c d e", 0), _row(1, "a b c d e", 1), _row(2, "f g h i j", 1)])
    clean, _ = clean_dataset(df, min_words=3)
    assert list(clean["id"]) == [2]


def test_source_prefix_removed_and_columns_dropped():
    df = _df([_row(0, "WASHINGTON (Reuters) - The senate voted today", 0)])
    clean, _ = clean_dataset(df, min_words=3)
    assert clean.loc[0, "text"] == "The senate voted today"
    assert "subject" not in clean.columns and "date" not in clean.columns
    assert clean.loc[0, "content"].startswith("Tiêu đề. The senate")


def test_split_is_stratified_disjoint_and_reproducible():
    rows = [_row(i, f"từ{i} " * 5, i % 2) for i in range(200)]
    clean, _ = clean_dataset(_df(rows), min_words=3)
    train, val, test = split_dataset(clean, seed=1)
    ids = [set(p["id"]) for p in (train, val, test)]
    assert not (ids[0] & ids[1]) and not (ids[0] & ids[2]) and not (ids[1] & ids[2])
    assert len(ids[0] | ids[1] | ids[2]) == len(clean)
    assert abs(len(train) - 140) <= 2 and abs(len(val) - 30) <= 2 and abs(len(test) - 30) <= 2
    for part in (train, val, test):
        assert abs(part["label"].mean() - 0.5) < 0.05
    train2, _, _ = split_dataset(clean, seed=1)
    assert list(train["id"]) == list(train2["id"])
