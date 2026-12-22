# Quy ước cho ứng dụng đặt phòng

- Giữ React, Vite, SQLite và API cổng 5191. Dùng truy vấn tham số. Không xóa dữ liệu để nâng cấp lược đồ.
- Ngừng phòng chỉ đặt rooms.retired_at theo UTC. Cấm DELETE phòng, sửa hoặc xóa lịch khi ngừng. Lịch tương lai giữ nguyên và được hủy riêng bằng cancelled_at.
- Chỉ gửi PATCH /api/rooms/:id/retire sau khi người dùng xác nhận tại thẻ phòng. Body phải có confirmed bằng boolean true. Bấm lại không đổi mốc ngừng.
- GET /api/rooms chỉ trả phòng đang hoạt động. Chặn cả đặt mới và đổi giờ với HTTP 409 ngay tại server. Lịch sử vẫn JOIN với tất cả phòng.
- Trước khi bàn giao, chạy npm run build và node --test trên dữ liệu tạm. Kiểm tra tải lại trang, gọi API trực tiếp và đối chiếu cả lịch hủy.
