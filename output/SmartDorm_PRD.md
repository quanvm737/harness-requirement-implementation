# Product Requirements Document (PRD)

## Document Metadata
- **Product Name:** SmartDorm
- **Version:** 1.0.0
- **Date:** 2026-07-02

## 1. Product Features
| ID | Title | Priority | Verification | Rationale | Traces From |
| --- | --- | --- | --- | --- | --- |
| FEAT-001 | Mở cửa bằng sinh trắc học | Must | Test | Giải quyết vấn đề sinh viên quên hoặc mất chìa khóa cơ học. | SR-001 |

## 2. User Stories & Use Cases
### US-001: As a Sinh viên, I want to quét vân tay tại cửa, so that tôi có thể vào phòng mà không cần chìa khóa.
- **Preconditions:** Sinh viên đã đăng ký vân tay với ban quản lý.
- **Main Flow:**
  1. Sinh viên đặt ngón tay lên đầu đọc vân tay.
  2. Đầu đọc quét và đối sánh dữ liệu.
  3. Đèn chuyển sang màu xanh lá và chốt cửa tự động mở.
  4. Sinh viên đẩy cửa bước vào.
- **Postconditions:** Cửa tự động khóa lại sau 5 giây.
- **Traces From:** FEAT-001

## 3. UI/UX Requirements
### 3.1 Personas
- **Nguyễn Văn Sinh** (Sinh viên nội trú)
  - *Needs:*
    - Quét vân tay nhanh chóng, nhạy
  - *Pain Points:*
    - Ngón tay bị ướt khi đi mưa khó quét

### 3.2 User Journeys
- Sinh viên đi học về -> Quét vân tay -> Cửa mở -> Vào phòng

### 3.3 Screen List
- Giao diện quản lý ticket sửa chữa trên Web
- App đăng ký phòng của sinh viên

### 3.4 Navigation Flow
Đăng nhập -> Gửi Ticket -> Theo dõi trạng thái

### 3.5 Accessibility Requirements
- Hỗ trợ giọng nói thông báo trạng thái khóa cửa cho người khiếm thị

## 4. Acceptance Criteria
| ID | Story Ref | Criteria | Expected Result |
| --- | --- | --- | --- |
| AC-001 | US-001 | Given sinh viên đã đăng ký vân tay, When sinh viên quét vân tay hợp lệ, Then khóa cửa mở trong vòng tối đa 1.0 giây. | Cửa mở ra và ghi nhận log vào database. |

