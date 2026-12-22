# Bài 15 · Ngừng dùng phòng mà không mất lịch sử

## Quyết định nghiệp vụ

Ngừng dùng là đóng nhận lịch mới. Các cuộc họp đã cam kết vẫn diễn ra theo giờ cũ, kể cả lịch tương lai. Chủ lịch được hủy riêng, nhưng đổi giờ tạo một lượt đặt mới nên bị chặn. Không có thao tác khôi phục trong phạm vi bài này.

Ứng dụng mẫu chưa phân quyền. Trong bản demo, người thao tác đóng vai người quản lý. Xác nhận chỉ tránh bấm nhầm, không thay thế xác thực. Trước khi triển khai thực tế phải giới hạn thao tác ngừng phòng cho quản trị và quyền xem lịch sử cho người có trách nhiệm.

## Màn hình

1. Ở Phòng họp, chọn Ngừng dùng. Ngay trên thẻ hiện tên phòng, hậu quả và hai lựa chọn. Quay lại đóng bảng mà không gửi yêu cầu. Trong lúc gửi, khóa nút xác nhận.
2. Thành công mới bỏ thẻ và báo nơi tra cứu. Nếu mất kết nối, yêu cầu tải lại để đối chiếu. Khi hết phòng thì khóa nút đặt. Form cũ vẫn phải qua kiểm tra máy chủ.
3. Lịch của tôi hiển thị phòng đã ngừng và khóa Đổi giờ. Lịch sử chỉ đọc, hiện cả dòng đã hủy, tên phòng và trạng thái.

## Dữ liệu và API

SQLite bổ sung rooms.retired_at TEXT nullable bằng ALTER TABLE khi thiếu cột. NULL nghĩa là đang nhận lịch. Mốc UTC ISO đầu tiên được giữ nguyên khi yêu cầu lặp. Không thay đổi rooms.id, bookings.room_id hoặc bất kỳ dòng lịch nào trong thao tác ngừng. Trạng thái phòng và cancelled_at của lịch độc lập.

| Yêu cầu | Kết quả |
|---|---|
| PATCH /api/rooms/:id/retire với {"confirmed":true} | 200 trả id, name, retiredAt. Sai xác nhận trả 400, thiếu phòng trả 404. Gọi lại trả cùng mốc. |
| GET /api/rooms | 200 chỉ những dòng có retired_at IS NULL. |
| POST /api/bookings | 201 khi hợp lệ, 404 nếu phòng không có, 409 nếu phòng đã ngừng hoặc trùng giờ. |
| PATCH /api/bookings/:id/reschedule | 409 nếu phòng đã ngừng, trước khi hủy dòng cũ. |
| GET /api/history | 200 JOIN toàn bộ phòng và lịch, có cả cancelledAt và retiredAt. |
| PATCH /api/bookings/:id/cancel | Hủy từng lịch bằng cancelled_at, vẫn dùng được sau khi ngừng phòng. |

~~~mermaid
flowchart TD
  A[Chọn Ngừng dùng] --> B{Xác nhận đúng phòng?}
  B -->|Quay lại| C[Giữ nguyên danh sách]
  B -->|Đồng ý| D[PATCH retire]
  D --> E{confirmed là true?}
  E -->|Không| F[400]
  E -->|Có| G[(SQLite cập nhật nếu retired_at rỗng)]
  G --> H{Tìm thấy phòng?}
  H -->|Không| I[404]
  H -->|Có| J[200 và bỏ thẻ phòng]
  K[Tải lại trang] --> L[GET rooms lọc phòng hoạt động]
  M[Đặt hoặc đổi giờ] --> N{Phòng đã ngừng?}
  N -->|Có| O[409 giữ nguyên lịch]
  N -->|Không| P[Kiểm tra trùng và ghi lịch hợp lệ]
  Q[Lịch sử] --> R[JOIN tất cả phòng với lịch kể cả đã hủy]
~~~

## Ba cách thử phá

| Tình huống | Thao tác và kết quả thực tế |
|---|---|
| Bỏ qua giao diện | DELETE phòng trả 404. PATCH thiếu body hoặc gửi chuỗi "true" trả 400. Phòng vẫn hoạt động. Hai lần xác nhận đúng trả cùng mốc ngừng. |
| Tải lại để tìm phòng vừa ngừng | Chromium tải lại vẫn chỉ còn Trúc và Mai. Form tự chọn Trúc. Lịch sử hiện đủ bốn dòng, gồm lịch Sen đã hủy và lịch Sen ngày 04/01/2027. |
| Dùng form cũ hoặc đổi giờ | POST vào ngày trống ở phòng Sen và PATCH đổi giờ đều trả 409. So sánh từng trường lịch trước và sau cho kết quả bằng nhau. Đặt Trúc trả 201, hủy riêng lịch tương lai ở Sen trả 200. |

[Ảnh xác nhận](evidence/01-xac-nhan.png) · [Sau khi ngừng](evidence/02-da-ngung.png) · [Form sau tải lại](evidence/03-tai-lai.png) · [Tra cứu](evidence/04-lich-su.png)
