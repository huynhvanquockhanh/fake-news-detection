## Run the native HTML website

From this project folder, start the API and static website with:

```powershell
.\.venv\Scripts\python.exe app.py
```

Then open `http://localhost:8504`. The page is served from `frontend/code.html`; FastAPI exposes the classifier at `/api/analyze`. Streamlit is no longer used to serve the website.

Hướng dẫn cài đặt và kịch bản quay demo: [docs/huong_dan_cai_dat_va_demo.md](docs/huong_dan_cai_dat_va_demo.md).

# 🛡️ Hệ thống AI tự động phân loại tin tức giả (Fake News Detection)

**Đồ án cơ sở 2** – Khoa Công nghệ thông tin, Trường Đại học Nam Cần Thơ  
**Sinh viên thực hiện:** Huỳnh Văn Quốc Khánh – **MSSV:** 234899 – **Lớp:** DH23Tin05

Hệ thống tự động phân loại bài báo thành tin thật hoặc tin giả dựa trên kỹ thuật xử lý ngôn ngữ tự nhiên **TF-IDF (Unigram + Bigram, 35.000 đặc trưng)** kết hợp mô hình **Calibrated Ridge Classifier**, đi kèm giao diện Web Demo trực quan hóa xác suất và giải thích các từ khóa tác động (XAI) theo thời gian thực. *(Lưu ý: Kết quả phân tích của hệ thống chỉ mang tính chất tham khảo hỗ trợ, không thay thế hoàn toàn việc kiểm chứng độc lập của con người).*

---

## 1. Kết quả đánh giá mô hình (Tập Test độc lập – 5.741 bài)

- **Thuật toán tối ưu:** Calibrated Ridge Classifier (`alpha=1.0`, `solver='auto'`)
- **Accuracy:** `99.27%`
- **Precision:** `99.33%` | **Recall:** `99.02%`
- **F1-Macro:** `0.9926`
- **ROC-AUC:** `0.9993`

---

## 2. Cấu trúc thư mục dự án

```text
fake-news-detection/
├── app.py                  # FastAPI API và phục vụ website
├── frontend/               # Giao diện HTML/CSS/JS
│   ├── code.html
│   ├── shared.css
│   ├── shared.js
│   ├── component.js
│   ├── three_scene.js
│   └── README.md
├── data/                   # Tệp CSV cục bộ, bị .gitignore loại trừ
│   ├── raw/isot/
│   │   ├── Fake.csv
│   │   └── True.csv
│   └── processed/
│       ├── bao_cao_lam_sach.csv
│       ├── train.csv
│       ├── val.csv
│       └── test.csv
├── docs/                   # Tài liệu và hình phân tích
├── models/                 # Mô hình cục bộ, bị .gitignore loại trừ
├── notebooks/              # Notebook thực nghiệm
├── src/                    # Mã tiền xử lý và huấn luyện
├── tests/                  # Kiểm thử
├── .gitignore
├── README.md
└── requirements.txt
```

Lưu ý: các CSV trong `data/` và mô hình `.joblib` trong `models/` chỉ nằm trên máy cục bộ, không có trên GitHub vì bị `.gitignore` loại trừ. Cần cung cấp các tệp này riêng khi thiết lập môi trường chạy.
