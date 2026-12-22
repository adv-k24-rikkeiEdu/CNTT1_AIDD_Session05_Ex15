# Nhật ký giao việc

## 1. Lời giao đã dùng

| Lần | Lời giao (chép nguyên văn) | Agent trả về gì | Bạn kiểm thế nào |
|---|---|---|---|
| 1 | Dựng đoạn mã JavaScript cho thao tác ngừng phòng theo AGENTS.md trong callback Node HTTP async. Dùng db.prepare của node:sqlite, url.pathname, request, response, await readJson(request), send(response,status,body). Chỉ trả về đoạn xử lý PATCH, không dùng thư viện khác. | Sinh hàm handleRetireRoom dùng UPDATE có điều kiện và kiểm xác nhận. | So với hợp đồng PATCH và chạy node --test trên SQLite tạm. |

## 2. Một chỗ agent làm lệch hoặc làm thiếu

- Lệch gì: Regex kết thúc ở mã phòng nên không khớp /retire. Hàm openDatabase chưa được định nghĩa. Bản nháp trả chung 409 cho cả phòng thiếu và đã ngừng.
- Phát hiện bằng cách nào: Đọc route được sinh và đối chiếu import db của starter.
- Đã xử lý và kiểm lại ra sao: Dùng đúng route và db có sẵn, kiểm confirmed nghiêm ngặt, phân biệt 404 với yêu cầu lặp trả 200. Build và kiểm thử API đạt. Tải lại Chromium vẫn thấy đủ lịch cũ trong Lịch sử.

Không thấy chỗ lệch thì ghi rõ đã kiểm những gì và thấy gì.

## Công cụ và phạm vi

Codex hỗ trợ đọc đề, soạn quy ước, hoàn thiện bài và kiểm thử. Phiên Qwen3 4B Instruct mới qua Ollama nhận AGENTS.md làm thông điệp hệ thống, không kèm lịch sử. Bảng trên ghi lời giao của phiên đó.
