# Hệ thống Quản lý Ký túc xá Thông minh (SmartDorm)

Dự án này nhằm xây dựng một hệ thống quản lý ký túc xá cho các trường Đại học.

## Vấn đề hiện tại
- Việc đăng ký phòng, đóng phí phòng và báo cáo sự cố cơ sở vật chất (hỏng điện, nước) đều thực hiện thủ công bằng giấy tờ.
- Ban quản lý không kiểm soát được học sinh ra vào giờ nghiêm trọng (sau 23:00 đêm).
- Học sinh thường quên chìa khóa phòng cơ học.

## Các tính năng chính cần có
- Đăng ký và xét duyệt phòng ký túc xá trực tuyến cho sinh viên.
- Cửa phòng tích hợp khóa thông minh (quét thẻ sinh viên hoặc vân tay).
- Gửi thông báo đến ban quản lý và phụ huynh khi sinh viên check-in muộn sau 23:00 đêm.
- Phân hệ báo cáo hỏng hóc cơ sở vật chất kèm hình ảnh, tự động phân công cho nhân viên sửa chữa.

## Ràng buộc
- Hệ thống backend chạy trên Node.js.
- Ngân sách phát triển dưới 300 triệu VND.
- Đảm bảo bảo mật thông tin sinh viên theo luật định.
