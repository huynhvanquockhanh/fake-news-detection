## Run the native HTML website

From this project folder, start the API and static website with:

```powershell
.\.venv\Scripts\python.exe app.py
```

Then open `http://localhost:8504`. The page is served from `frontend/code.html`; FastAPI exposes the classifier at `/api/analyze`. Streamlit is no longer used to serve the website.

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
├── app.py                  # FastAPI website and classifier API
├── data/
│   ├── raw/                # Dữ liệu gốc ISOT (không đưa lên GitHub)
│   └── processed/          # Dữ liệu đã làm sạch và chia train/val/test
├── docs/
│   ├── figures/            # Toàn bộ biểu đồ EDA, so sánh mô hình, ROC-AUC, Top Features
│   └── test_log_g42.txt    # Log kết quả kiểm thử tự động các kịch bản nhập liệu
├── models/                 # Mô hình đã huấn luyện và tối ưu (best_model_final.joblib)
├── notebooks/              # Chuỗi notebook thực nghiệm (00 -> 07)
├── src/fakenews/           # Thư viện lõi (data, preprocess, baseline, models, tuning)
├── tests/                  # Bộ kiểm thử tự động (pytest)
└── requirements.txt        # Danh sách thư viện phụ thuộc
