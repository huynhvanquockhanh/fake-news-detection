# Hướng dẫn cài đặt và quay video demo

## 1. Giới thiệu

Website dùng **FastAPI + Uvicorn** để phục vụ API và giao diện HTML/CSS/JavaScript trong thư mục `frontend/`. Ứng dụng không chạy bằng Streamlit. Mô hình phân tích được nạp từ `models/best_model_final.joblib`.

## 2. Yêu cầu

- Windows 10/11 và Python 3.14.7 (phiên bản dùng trong môi trường phát triển hiện tại).
- Git để lấy mã nguồn.
- Tệp mô hình `best_model_final.joblib`, được cung cấp riêng vì Git bỏ qua các tệp `.joblib`.
- Kết nối Internet để cài thư viện lần đầu.

> **Lưu ý:** Các tệp CSV trong `data/` không cần thiết để chạy chức năng kiểm chứng trên website. Tệp mô hình là bắt buộc.

## 3. Lấy mã nguồn

Mở PowerShell tại thư mục muốn lưu dự án và chạy:

```powershell
git clone https://github.com/huynhvanquockhanh/fake-news-detection.git
cd fake-news-detection
```

Nếu đã có thư mục dự án, mở PowerShell tại thư mục gốc đó thay cho bước clone.

## 4. Tạo môi trường và cài thư viện

```powershell
py -3.14 -m venv .venv
.\.venv\Scripts\python.exe -m pip install --upgrade pip
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
```

Lệnh cuối cài toàn bộ thư viện trong dự án, bao gồm các gói phục vụ huấn luyện và notebook nên có thể mất thời gian. Để chỉ chạy website demo, có thể cài các thư viện runtime cần thiết:

```powershell
.\.venv\Scripts\python.exe -m pip install fastapi uvicorn numpy pandas scikit-learn==1.9.1
```

## 5. Đặt mô hình và chạy website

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

## 6. Kịch bản video demo (khoảng 3–4 phút)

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
