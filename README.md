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

### 1. Kết quả đánh giá mô hình (Tập Test độc lập – 5.741 bài)

- **Thuật toán tối ưu:** Calibrated Ridge Classifier (`alpha=1.0`, `solver='auto'`)
- **Accuracy:** `99.27%`
- **Precision:** `99.33%` | **Recall:** `99.02%`
- **F1-Macro:** `0.9926`
- **ROC-AUC:** `0.9993`

---

### 2. Cấu trúc thư mục dự án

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

# Hướng dẫn cài đặt và quay video demo

### 1. Giới thiệu

Website dùng **FastAPI + Uvicorn** để phục vụ API và giao diện HTML/CSS/JavaScript trong thư mục `frontend/`. Ứng dụng không chạy bằng Streamlit. Mô hình phân tích được nạp từ `models/best_model_final.joblib`.

### 2. Yêu cầu

- Windows 10/11 và Python 3.14.7 (phiên bản dùng trong môi trường phát triển hiện tại).
- Git để lấy mã nguồn.
- Tệp mô hình `best_model_final.joblib`, được cung cấp riêng vì Git bỏ qua các tệp `.joblib`.
- Kết nối Internet để cài thư viện lần đầu.

> **Lưu ý:** Các tệp CSV trong `data/` không cần thiết để chạy chức năng kiểm chứng trên website. Tệp mô hình là bắt buộc.

### 3. Lấy mã nguồn

Mở PowerShell tại thư mục muốn lưu dự án và chạy:

```powershell
git clone https://github.com/huynhvanquockhanh/fake-news-detection.git
cd fake-news-detection
```

Nếu đã có thư mục dự án, mở PowerShell tại thư mục gốc đó thay cho bước clone.

### 4. Tạo môi trường và cài thư viện

```powershell
py -3.14 -m venv .venv
.\.venv\Scripts\python.exe -m pip install --upgrade pip
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
```

Lệnh cuối cài toàn bộ thư viện trong dự án, bao gồm các gói phục vụ huấn luyện và notebook nên có thể mất thời gian. Để chỉ chạy website demo, có thể cài các thư viện runtime cần thiết:

```powershell
.\.venv\Scripts\python.exe -m pip install fastapi uvicorn numpy pandas scikit-learn==1.9.1
```

### 5. Đặt mô hình và chạy website

Chép tệp `best_model_final.joblib` vào đúng vị trí:

```text
fake-news-detection/
└── models/
    └── best_model_final.joblib
```

Từ thư mục gốc dự án, chạy:

```powershell
.\.venv\Scripts\python.exe app.py
```

Mở `http://localhost:8504`. Kiểm tra trạng thái API tại `http://localhost:8504/health`; phản hồi cần có `"model_exists": true`. Dừng máy chủ bằng `Ctrl + C`.

Nếu báo thiếu mô hình, kiểm tra tên và vị trí tệp. Nếu xuất hiện `WinError 10048`, cổng 8504 đã được một phiên ứng dụng khác sử dụng; dừng phiên cũ bằng `Ctrl + C` hoặc tiếp tục dùng trang đang chạy.

### 6. Kịch bản video demo (khoảng 3–4 phút)

1. **Giới thiệu:** Nêu tên đề tài và mục tiêu hỗ trợ nhận diện dấu hiệu tin giả.
2. **Mở website:** Giới thiệu giao diện, lựa chọn chủ đề và các bài mẫu.
3. **Kiểm chứng:** Chọn một bài mẫu tiếng Anh, bấm **Kiểm chứng ngay**, trình bày nhãn và xác suất mô hình.
4. **Giải thích:** Chỉ vào từ/cụm từ tô màu và bảng hướng tác động. Nói rõ đây là tín hiệu của mô hình, không phải kết luận xác minh độc lập.
5. **Tính năng khác:** Mở một kết quả trong lịch sử, minh họa chọn mục để xóa và chuyển sáng/tối.
6. **Kết luận:** Nhắc người xem đối chiếu nguồn tin; kết quả mô hình chỉ mang tính tham khảo.

### Chuẩn bị quay

- Dùng OBS Studio hoặc Xbox Game Bar (`Win + Alt + R`) để quay màn hình; kiểm tra micro trước khi ghi.
- Đóng cửa sổ và thông báo không liên quan; mở sẵn website và chuẩn bị bài mẫu.
- Quay toàn bộ cửa sổ trình duyệt, giữ chữ dễ đọc; không cần đưa cửa sổ terminal lên hình sau khi website đã khởi động.
- Lưu video MP4 với tên dễ nhận biết, ví dụ `Video_Demo_Fake_News_Detection.mp4`.
