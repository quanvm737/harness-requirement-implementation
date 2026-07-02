# Business Requirements Document (BRD)

## Document Metadata
- **Project Name:** SmartDorm
- **Version:** 1.0.0
- **Date:** 2026-07-02
- **Domain:** Education / Facility Management

## 1. Vision and Objectives
### 1.1 Vision
Hiện đại hóa và nâng cao mức độ an toàn cho môi trường sống ký túc xá.

### 1.2 Strategic Alignment
Chuyển đổi số quản lý cơ sở vật chất của trường Đại học.

### 1.3 Business Objectives
- **OBJ-001: Tự động hóa điểm danh giới nghiêm**
  - *Description:* Ghi nhận 100% lượt sinh viên ra vào sau 23:00 và gửi cảnh báo tự động.
  - *Success Criteria:* Không bỏ sót trường hợp sinh viên đi muộn.

### 1.4 Key KPIs
- Thời gian xử lý yêu cầu sửa chữa cơ sở vật chất giảm từ 3 ngày xuống dưới 24 giờ.

## 2. Problem Statement
### 2.1 Current State (As-Is)
Việc quản lý ra vào, chìa khóa phòng và sửa chữa hỏng hóc hiện tại làm thủ công hoàn toàn trên sổ sách.

### 2.2 Key Pain Points
- Mất chìa khóa cơ học thường xuyên.
- Không kiểm soát được giờ giới nghiêm.
- Trễ nải trong sửa chữa điện nước.

### 2.3 Desired Future State (To-Be)
Khu nội trú thông minh vận hành tự động, báo cáo tức thời qua App di động.

### 2.4 Gap Analysis
Lắp đặt khóa cửa điện tử tích hợp mạng, xây dựng module ticket sửa chữa tự động điều phối.

## 3. Stakeholder Register
| Name | Role | Influence | Expectation | Communication |
| --- | --- | --- | --- | --- |
| Trưởng Ban KTX | Sponsor | High | Giao diện báo cáo trực quan, tối ưu hóa quy trình điều phối. | Báo cáo tuần qua Dashboard |

## 4. Scope and Capabilities
### 4.1 In-Scope
- Đăng ký phòng trực tuyến
- Mở khóa bằng vân tay
- Thông báo giờ giới nghiêm

### 4.2 Out-of-Scope
- Hệ thống tin tức trường học

### 4.3 Key Capabilities
- Mở khóa trong 0.5s
- Tự động phân phối ticket sửa chữa theo ca trực

## 5. Business Rules
| ID | Name | Type | Enforcement | Description |
| --- | --- | --- | --- | --- |
| BR-001 | Quy tắc giờ giới nghiêm | Action Enabler | Mandatory | Sinh viên check-in sau 23:00 đêm shall bị hệ thống đánh dấu đi muộn và gửi thông báo cho ban quản lý. |

## 6. Constraints and Assumptions
### 6.1 Technical Constraints
- Backend chạy trên Node.js

### 6.2 Regulatory Constraints
- Bảo mật thông tin sinh viên theo luật định

### 6.3 Assumptions
- Business: Sinh viên tự nguyện cung cấp vân tay
- Technical: Wifi phủ sóng hành lang ổn định

## 7. Risks and Issues
### 7.1 Risk Registry
| ID | Description | Prob | Impact | Mitigation | Owner |
| --- | --- | --- | --- | --- | --- |
| RISK-001 | Mất điện toàn khu khiến khóa vân tay không hoạt động | Low | High | Khóa phòng phải có bộ lưu điện dự phòng (UPS) và cơ chế mở bằng khóa cơ dự phòng khẩn cấp. | Đội Vận hành Kỹ thuật |

## 8. Stakeholder Requirements
| ID | Title | Priority | Source | Description |
| --- | --- | --- | --- | --- |
| SR-001 | Mở khóa từ xa trong trường hợp khẩn cấp | Must | Trưởng ban Quản lý KTX | Ban quản lý shall có khả năng mở khóa bất kỳ phòng nào từ xa trong tình huống khẩn cấp (hỏa hoạn, tai nạn). |

