# Requirement Tool — Harness Điều Khiển Model Sinh BRD, PRD & SAD

Harness/Orchestrator giúp agent AI tự động sinh bộ tài liệu yêu cầu phần mềm chuẩn công nghiệp (BRD, PRD, SAD, Quality Report, Traceability Matrix) thông qua một pipeline gồm 7 giai đoạn.

Công cụ được thiết kế dựa trên **10 nguồn tài liệu tham khảo khoa học chính thức** (ISO/IEC/IEEE 29148, SWEBOK V4.0, IIBA BABOK v3, ISO 42010, arc42, C4 Model, và Gotel & Finkelstein).

---

## 🛠️ Tính Năng Nổi Bật

1. **7 Giai Đoạn Pipeline Chặt Chẽ**:
   - `project-setup` & `requirements-elicitation`: Thiết lập thông tin và bối cảnh dự án.
   - `brd-generation` (8 sections): Tạo tài liệu Business Requirements Document (vision, rules, stakeholder requirements).
   - `prd-generation` (4 sections): Tạo tài liệu Product Requirements Document (features, use cases, acceptance criteria).
   - `sad-generation` (6 sections): Tạo tài liệu Software Architecture Document (C4 views, deployment, ADRs).
   - `quality-check`: Audit chất lượng yêu cầu dựa trên **9 tiêu chí ISO 29148**.
   - `traceability-validation`: Kiểm tra và sinh ma trận truy vết hai chiều (bidirectional traceability).

2. **Giao Tiếp Agent-to-Agent (Stdin/Stdout)**:
   - Hỗ trợ giao thức JSON line qua stdin/stderr cho phép các agent khác điều khiển pipeline dễ dàng.

3. **Validation Chặt Chẽ**:
   - Tích hợp JSON Schema validator client-side gọn nhẹ để kiểm tra tính hợp lệ của dữ liệu trước khi chuyển tiếp giai đoạn.

---

## 🚀 Hướng Dẫn Sử Dụng

### Cài Đặt
```bash
npm install
```

### Chạy Thử Nghiệm Với Dữ Liệu Mẫu (Batch Mode)
Sử dụng file bối cảnh mẫu `examples/sample-context.json` (Hệ thống điểm danh học sinh thông minh HESD) để sinh bộ tài liệu hoàn chỉnh:
```bash
node index.js --mode batch --context ./examples/sample-context.json --project HESDSystem
```

### Output Sinh Ra (trong thư mục `output/`)
- `HESDSystem_BRD.md`: Tài liệu Business Requirements Document.
- `HESDSystem_PRD.md`: Tài liệu Product Requirements Document.
- `HESDSystem_SAD.md`: Tài liệu Software Architecture Document.
- `HESDSystem_QualityReport.md`: Báo cáo đánh giá chất lượng ISO 29148.
- `HESDSystem_TraceabilityMatrix.md`: Ma trận truy vết yêu cầu & kiến trúc.
- `HESDSystem_data.json`: Toàn bộ dữ liệu cấu trúc tích lũy của hệ thống.
- `HESDSystem_state.json`: Log trạng thái lưu vết pipeline.

### Chạy Unit Test
```bash
npm test
```

---

## 📚 Tài Liệu Tham Khảo Khoa Học
- **ISO/IEC/IEEE 29148:2018** (Requirements Engineering)
- **SWEBOK V4.0 (2024)** (Software Requirements KA)
- **IIBA BABOK Guide v3** (Requirements Classification Schema)
- **ISO/IEC/IEEE 42010:2022** (Architecture Description)
- **Paul Clements et al.** (Views and Beyond Architecture Documentation)
- **Simon Brown** (C4 Model)
- **arc42** (Architecture Template)
- **Gotel & Finkelstein (1994)** (Requirements Traceability Problem)
