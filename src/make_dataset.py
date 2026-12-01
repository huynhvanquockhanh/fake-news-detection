"""Tạo dữ liệu sạch cho huấn luyện: python src/make_dataset.py"""
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "src"))

import pandas as pd  # noqa: E402

from fakenews.data import clean_dataset, load_isot, save_splits, split_dataset  # noqa: E402


def main() -> None:
    raw_dir = ROOT / "data" / "raw" / "isot"
    if not (raw_dir / "True.csv").exists() or not (raw_dir / "Fake.csv").exists():
        sys.exit("Chưa có True.csv và Fake.csv trong data/raw/isot/.")

    df = load_isot(raw_dir)
    clean, report = clean_dataset(df)
    train, val, test = split_dataset(clean)
    out_dir = ROOT / "data" / "processed"
    paths = save_splits(train, val, test, out_dir)
    report.to_csv(out_dir / "bao_cao_lam_sach.csv", index=False)

    pd.set_option("display.width", 200)
    print(report.to_string(index=False))
    print()
    for name, part in (("train", train), ("val", val), ("test", test)):
        share = part["label"].mean()
        print(f"{name:<5} {len(part):>6} bài, tin giả {share:.1%}")
    print("\nĐã lưu:", ", ".join(p.name for p in paths), "vào", out_dir)


if __name__ == "__main__":
    main()
