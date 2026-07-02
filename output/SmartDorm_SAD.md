# Software Architecture Document (SAD)

## Document Metadata
- **System Name:** SmartDorm
- **Version:** 1.0.0
- **Date:** 2026-07-02

## 1. System Overview
### 1.1 Architectural Vision
Hệ thống SmartDorm kết nối các thiết bị IoT khóa cửa biên với server quản trị trung tâm thông qua mạng LAN nội bộ bảo mật.

### 1.2 Architectural Style
Client-Server / IoT Edge Controller

### 1.3 Technology Stack
- **Frontend:** React.js
- **Backend:** Node.js
- **Database:** PostgreSQL
- **Infrastructure:** Raspberry Pi Edge Gateway, Docker

### 1.4 C4 System Context
Sơ đồ kết nối giữa thiết bị khóa thông minh Smart Lock và máy chủ quản trị.

**External Systems:**

### 1.5 C4 Containers
- **Edge Gateway Controller** (Python / Raspberry Pi): Kết nối trực tiếp các đầu đọc vân tay tại hành lang và điều khiển rơ-le khóa cửa. (*Responsibility: Xử lý kiểm soát truy cập offline*)

## 2. Component Design (Module View)
### 2.1 Component Catalog
| ID | Name | Container | Responsibility | Traces From |
| --- | --- | --- | --- | --- |
| COMP-001 | LockController | Edge Gateway Controller | Điều khiển tín hiệu phần cứng mở khóa cửa khi nhận tín hiệu vân tay hợp lệ. | FEAT-001, US-001 |

### 2.2 Design Patterns
- Event-Driven Pattern

## 3. Data Architecture
- **Database Type:** Relational

### 3.1 Logical Entities
#### Entity: fingerprints
Lưu trữ mã hash mẫu vân tay của sinh viên
| Attribute | Type | Constraints |
| --- | --- | --- |
| id | INT | PK |
| hash | TEXT | Not Null |

### 3.2 Data Flows
- Vân tay -> Quét hash -> Đối sánh -> Gửi tín hiệu mở cửa

### 3.3 Security & Encryption
Không lưu hình ảnh vân tay gốc, chỉ lưu mã hash băm bảo mật một chiều.

## 4. Integration & API Design
- **Protocol:** gRPC
- **Authentication:** mTLS giữa Edge Gateway và API Server

### 4.1 Endpoints
| ID | Method | Path | Description | Component Ref |
| --- | --- | --- | --- | --- |
| API-001 | POST | /LockService/OpenDoor | Lệnh RPC yêu cầu mở khóa cửa phòng cụ thể từ server trung tâm. | COMP-001 |

## 5. Deployment View (Allocation)
- **Deployment Model:** On-Premise

### 5.1 Environments
#### Environment: Local Production
- **Infrastructure:** Máy chủ đặt tại phòng máy tính của trường và các Edge Gateway kết nối LAN
- **Containers Deployed:** Edge Gateway Controller

### 5.2 Backup & Disaster Recovery
Sao lưu offline tự động hàng tuần vào thiết bị lưu trữ NAS

## 6. Architecture Decisions (ADR)
### ADR-001: Lưu trữ dữ liệu vân tay dạng Hash tại Edge Gateway
- **Status:** Accepted
- **Context:** Đảm bảo hệ thống vẫn có thể mở cửa khi mất kết nối mạng với máy chủ trung tâm.
- **Decision:** Lưu cơ sở dữ liệu xác thực cục bộ (hash vân tay) tại Edge Gateway của từng tầng.
- **Consequences:** Sinh viên vẫn có thể vào phòng khi mất mạng, đồng thời bảo mật thông tin sinh trắc học.

