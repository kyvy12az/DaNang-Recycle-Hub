# DaNang Recycle Hub

Ứng dụng di động hỗ trợ nhận diện, phân loại rác theo thời gian thực bằng YOLO và kết nối người bán vật liệu tái chế với người thu gom tại Đà Nẵng. Trợ lý AI giúp người dùng tra cứu hướng dẫn tái chế và tìm bài đăng phù hợp.

## Tính năng chính

- **Nhận diện rác** — Quét qua camera theo thời gian thực để xem khung nhận diện, loại rác dự đoán và độ tin cậy. Trong luồng đăng bán, người dùng có thể chụp hoặc chọn ảnh, kiểm tra kết quả phân loại và nhập khối lượng.
- **Đăng bán và thu gom** — Đăng vật liệu tái chế, chọn địa chỉ trên bản đồ và thời gian thu gom, tìm bài bán, nhận đơn và theo dõi trạng thái.
- **Trợ lý AI tái chế** — Tra cứu hướng dẫn kèm nguồn, tìm bài bán theo loại vật liệu, khối lượng, khu vực hoặc bán kính. Bộ nhớ hội thoại giúp xử lý câu hỏi tiếp nối như “Còn trong 5 km thì sao?”.
- **Nhắn tin và hẹn lịch** — Người bán và người thu gom trao đổi trực tiếp, dùng AI tạo lịch nháp, gửi và xác nhận lời hẹn. Hệ thống gửi lời nhắc trong tin nhắn trước 30 phút và khi đến giờ hẹn.
- **Tài khoản và cộng đồng** — Quản lý hồ sơ, xem ví và giao dịch, tích lũy Điểm Xanh, đổi quà, đọc bài viết kiến thức và xem bảng xếp hạng.
- **Quản trị** — Quản lý người dùng, đơn thu gom, danh mục và giá vật liệu, bài viết, quà tặng và bảng xếp hạng.

## Cấu trúc dự án

| Thư mục | Vai trò |
| --- | --- |
| `app/` | Ứng dụng di động dùng React Native, Expo Router và TypeScript |
| `admin/` | Trang quản trị dùng React, Vite và Tailwind CSS |
| `backend/` | API Express, xác thực JWT, dữ liệu MongoDB và kết nối Socket.IO |
| `ai-server/` | Dịch vụ FastAPI chạy mô hình YOLO cho ảnh và khung hình camera |
| `agentic-rag/` | Dịch vụ FastAPI dùng LangChain và LangGraph cho trợ lý tái chế và lịch nháp |
| `docs/` | Tài liệu kỹ thuật và hình minh họa |

Trợ lý AI truy xuất hướng dẫn theo ngữ nghĩa từ **Supabase** bằng **Jina Embeddings**. Bài bán được tìm qua API Express từ **MongoDB**. Bộ nhớ trợ lý lưu trong `chat_sessions`, còn lịch hẹn lưu trong `pickup_schedules`.

## Cài đặt và chạy trên Windows

Chuẩn bị Node.js LTS, npm, Python 3.11, Git và một MongoDB đang chạy hoặc một cụm MongoDB Atlas. Mở một cửa sổ PowerShell riêng cho mỗi dịch vụ. Các khối lệnh bên dưới bắt đầu tại thư mục gốc sau khi clone.

### 1. Chuẩn bị dự án

```powershell
git clone https://github.com/kyvy12az/DaNang-Recycle-Hub.git
cd DaNang-Recycle-Hub
Copy-Item .env.example .env
```

Điền `MONGO_URI` và `JWT_SECRET` vào `.env` ở thư mục gốc. Express và dịch vụ Agentic RAG dùng cùng `JWT_SECRET`.

| Biến | Mục đích |
| --- | --- |
| `EXPO_PUBLIC_API_URL` | Địa chỉ Express mà thiết bị chạy Expo có thể truy cập |
| `MONGO_URI`, `JWT_SECRET`, `PORT` | Kết nối MongoDB, ký và xác minh JWT, cổng Express |
| `YOLO_URL` | Địa chỉ dịch vụ YOLO, ví dụ `http://127.0.0.1:8000` |
| `RECYCLE_CHAT_SERVICE_URL` | Địa chỉ FastAPI của trợ lý AI, mặc định `http://127.0.0.1:8001` |
| `OPENAI_API_KEY`, `GROQ_API_KEY` | Khóa API cho trợ lý AI và phân tích câu tìm bài |
| `JINA_API_KEY`, `SUPABASE_SECRET_KEY` | Tạo embedding và truy cập kho hướng dẫn |
| `SUPABASE_URL` hoặc `EXPO_PUBLIC_SUPABASE_URL` | Địa chỉ dự án Supabase |
| `ADMIN_WEB_ORIGIN` | Origin của trang quản trị, ví dụ `http://localhost:5173` |

Các biến AI có thể thêm trực tiếp vào `.env` gốc. Xem [.env.example](.env.example) để cấu hình thêm Google OAuth, GitHub OAuth, lưu trữ ảnh, Goong Maps và MoMo khi dùng các chức năng tương ứng. Giữ các khóa bí mật ở phía máy chủ.

### 2. Chạy dịch vụ YOLO

Đặt `YOLO_URL=http://127.0.0.1:8000` trong `.env` gốc để Express dùng tiến trình YOLO được khởi động bằng các lệnh dưới đây.

```powershell
cd ai-server
py -3.11 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m uvicorn main:app --host 127.0.0.1 --port 8000
```

### 3. Chạy Express API

```powershell
cd backend
npm install
npm run dev
```

API mặc định chạy tại `http://localhost:5000`.

### 4. Chạy dịch vụ Agentic RAG

```powershell
cd agentic-rag
py -3.11 -m venv .venv-win
.\.venv-win\Scripts\python.exe -m pip install -r requirements.txt
.\.venv-win\Scripts\python.exe -m uvicorn chat_api:app --host 127.0.0.1 --port 8001
```

Nếu Supabase chưa có kho hướng dẫn, làm theo [hướng dẫn Agentic RAG](agentic-rag/README.md) để tạo bảng, nạp embedding và tạo hàm tìm kiếm. Tài liệu này cũng có ví dụ kiểm thử chatbot bằng Postman.

### 5. Chạy ứng dụng di động

Tại **thư mục gốc** của dự án:

```powershell
npm install
npm start
```

Nếu chạy trên điện thoại thật, đặt `EXPO_PUBLIC_API_URL` thành địa chỉ IP nội mạng của máy chạy Express, ví dụ `http://192.168.1.10:5000`, và kết nối hai thiết bị vào cùng mạng. Có thể chạy `npm run android` hoặc `npm run ios` để tạo bản chạy native với bộ công cụ tương ứng.

### 6. Chạy trang quản trị

Tạo `admin/.env.local` với `VITE_API_URL=http://localhost:5000`. Để đăng nhập GitHub, cấu hình thêm `VITE_GITHUB_CLIENT_ID` và các biến GitHub OAuth phía Express.

```powershell
cd admin
npm install
npm run dev
```

Mở `http://localhost:5173`.

## Kiểm tra nhanh

- Mở `http://127.0.0.1:8000/health` để kiểm tra dịch vụ YOLO.
- Dùng Postman gửi `POST http://127.0.0.1:8001/api/chat` với JWT của ứng dụng để thử trợ lý AI.
- Chạy `npm run lint` ở thư mục gốc để kiểm tra mã ứng dụng di động. Chạy `npm test` trong `admin/` để chạy bộ kiểm thử trang quản trị.

Dự án được thực hiện phục vụ học tập và nghiên cứu.
