# 🛠️ Requirement Tool — Model Control Harness for BRD, PRD & SAD Generation / Harness Điều Khiển Model Sinh BRD, PRD & SAD

[![Standards: ISO/IEC/IEEE 29148](https://img.shields.io/badge/Standards-ISO%2FIEC%2FIEEE%2029148-blue?style=for-the-badge)](https://www.iso.org/standard/72087.html)
[![Workflow: 7-Stage Pipeline](https://img.shields.io/badge/Workflow-7--Stage%20Pipeline-brightgreen?style=for-the-badge)]()
[![Engine: Gemini API](https://img.shields.io/badge/Engine-Gemini%20API-orange?style=for-the-badge)]()
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge)]()

---

<details open>
<summary><b>🇺🇸 English Version</b></summary>

## 📖 Overview

The **Requirement Tool** is a model control harness and orchestrator designed to help AI agents automatically generate industry-standard software requirements documentation (including Business Requirements Document, Product Requirements Document, Software Architecture Document, Quality Report, and Traceability Matrix) through a 7-stage pipeline.

The tool is built based on **10 official scientific reference sources** (including ISO/IEC/IEEE 29148, SWEBOK V4.0, IIBA BABOK v3, ISO 42010, arc42, C4 Model, and Gotel & Finkelstein).

---

## 🌟 Key Features

*   **Rigorous 7-Stage Pipeline**: Walks through project setup, elicitation, BRD, PRD, SAD, quality audits, and traceability validation.
*   **Agent-to-Agent Communication**: Supports a JSON line protocol over `stdin/stdout` for seamless integration and control by other AI agents.
*   **Strict Client-Side Validation**: Integrates a lightweight JSON Schema validator to verify integrity before transitioning between stages.
*   **Academic & Industry Standards**: Evaluates requirement quality against **9 ISO 29148 criteria** and builds bidirectional traceability.

---

## 📁 Directory Structure

```text
RequirementTool/
├── examples/                      # Sample input context and configuration files
│   ├── sample-context.json        # Smart attendance system HESD sample context
│   └── sample-project.md          # Sample markdown context file
├── output/                        # Default directory for generated outputs
├── src/                           # Core source files of the harness
│   ├── adapters/                  # Stdin/Stdout & Gemini API adapters
│   ├── pipeline/                  # Pipeline execution and orchestration controller
│   ├── prompts/                   # System instructions and prompt templates
│   ├── stages/                    # Individual handlers for the 7 stages
│   ├── templates/                 # Validation schemas and output templates
│   └── utils/                     # Helper modules (JSON parsing, file system)
├── index.js                       # CLI Entry Point
└── package.json                   # Project metadata and dependency configuration
```

### Detailed Breakdown

| Directory / File | Description |
| :--- | :--- |
| **[`examples/`](examples/)** | Pre-defined examples including JSON and Markdown templates to bootstrap the tool. |
| **[`output/`](output/)** | Target folder where final documents (BRD, PRD, SAD, reports, logs) are generated. |
| **[`src/adapters/`](src/adapters/)** | Manages interface channels: either Gemini API direct calling or standard Stdin/Stdout for agent communications. |
| **[`src/prompts/`](src/prompts/)** | Houses system prompts and guidelines for each document generation step. |
| **[`src/stages/`](src/stages/)** | Specific handlers performing steps from setup, requirements elicitation, through document drafting and audits. |
| **[`index.js`](index.js)** | Command line interface entry point supporting run modes and arguments configuration. |

---

## 🔄 Workflow & Run Modes

### The 7-Stage Execution Pipeline
```mermaid
graph TD
    A[Input Context / sample-context.json] --> B[1. project-setup]
    B --> C[2. requirements-elicitation]
    C --> D[3. brd-generation]
    D --> E[4. prd-generation]
    E --> F[5. sad-generation]
    F --> G[6. quality-check]
    G --> H[7. traceability-validation]
    
    H --> I[output/ Project_BRD.md]
    H --> J[output/ Project_PRD.md]
    H --> K[output/ Project_SAD.md]
    H --> L[output/ Project_QualityReport.md]
    H --> M[output/ Project_TraceabilityMatrix.md]
```

### The 2 Operational Run Modes
1.  **Stdin Mode (Default)**: Receives JSON line protocols via standard input/output. This is designed for AI-to-AI orchestration where other agents control the flow.
2.  **Batch Mode**: Reads an offline context file directly (JSON or Markdown) and runs the entire pipeline end-to-end to generate output files in the output directory.

---

## ⚙️ CLI Arguments

Configure the harness tool using the following arguments:

| Argument | Mode | Default | Description |
| :--- | :--- | :--- | :--- |
| `--mode <stdin\|batch>` | Stdin / Batch | `stdin` | Sets execution interface. Auto-switches to `batch` if `--context` is specified. |
| `--context <path>` | Batch | `null` | Path to JSON or Markdown context file containing project information. |
| `--project <name>` | All | `MyProject` | Name of the project (derived from context file name if omitted). |
| `--output <dir>` | All | `./output` | Output folder location. |
| `--lang <lang>` | All | `vi` | Target language for the output documents (`vi` or `en`). |
| `--only <stages>` | All | `null` | Comma-separated list of stage names to execute specific stages only. |

---

## 🚀 Getting Started

### 👥 Installation
Install dependencies:
```bash
npm install
```

### 🤖 Running Sample Project (Batch Mode)
Execute the harness on the HESD (Harnessing Educational Smart Attendance System) example to generate a full requirement stack:
```bash
node index.js --mode batch --context ./examples/sample-context.json --project HESDSystem
```
Or run with a markdown context file directly:
```bash
npx vm ./examples/sample-project.md
```

### 📁 Generated Outputs (in `output/` directory)
- `HESDSystem_BRD.md`: Business Requirements Document.
- `HESDSystem_PRD.md`: Product Requirements Document.
- `HESDSystem_SAD.md`: Software Architecture Document.
- `HESDSystem_QualityReport.md`: ISO 29148 quality assessment report.
- `HESDSystem_TraceabilityMatrix.md`: Requirements & architecture traceability matrix.
- `HESDSystem_data.json`: All accumulated structured data of the system.
- `HESDSystem_state.json`: Pipeline state logs.

### 🧪 Running Tests
Run unit tests:
```bash
npm test
```

---

## 📚 Scientific References
*   **ISO/IEC/IEEE 29148:2018** (Requirements Engineering)
*   **SWEBOK V4.0 (2024)** (Software Requirements KA)
*   **IIBA BABOK Guide v3** (Requirements Classification Schema)
*   **ISO/IEC/IEEE 42010:2022** (Architecture Description)
*   **Paul Clements et al.** (Views and Beyond Architecture Documentation)
*   **Simon Brown** (C4 Model)
*   **arc42** (Architecture Template)
*   **Gotel & Finkelstein (1994)** (Requirements Traceability Problem)

</details>

---

<details>
<summary><b>🇻🇳 Bản Tiếng Việt</b></summary>

## 📖 Tổng Quan

**Requirement Tool** là một harness điều khiển model và orchestrator giúp agent AI tự động sinh bộ tài liệu đặc tả yêu cầu phần mềm chuẩn công nghiệp (bao gồm Business Requirements Document, Product Requirements Document, Software Architecture Document, Quality Report, và Traceability Matrix) thông qua một pipeline gồm 7 giai đoạn.

Công cụ được thiết kế dựa trên **10 nguồn tài liệu tham khảo khoa học chính thức** (bao gồm ISO/IEC/IEEE 29148, SWEBOK V4.0, IIBA BABOK v3, ISO 42010, arc42, C4 Model, và Gotel & Finkelstein).

---

## 🌟 Tính Năng Nổi Bật

*   **7 Giai Đoạn Pipeline Chặt Chẽ**: Đi qua từ thiết lập dự án, khơi gợi yêu cầu, BRD, PRD, SAD, đánh giá chất lượng và kiểm tra ma trận truy vết.
*   **Giao Tiếp Agent-to-Agent**: Hỗ trợ giao thức JSON line qua `stdin/stdout` cho phép các agent AI khác dễ dàng tích hợp và điều khiển.
*   **Validation Chặt Chẽ**: Tích hợp JSON Schema validator client-side gọn nhẹ để kiểm tra tính hợp lệ của dữ liệu trước khi chuyển tiếp giai đoạn.
*   **Tiêu Chuẩn Học Thuật & Công Nghiệp**: Đánh giá chất lượng yêu cầu dựa trên **9 tiêu chí ISO 29148** và tự động sinh ma trận truy vết hai chiều.

---

## 📁 Cấu Trúc Thư Mục

```text
RequirementTool/
├── examples/                      # Tài liệu bối cảnh và cấu hình mẫu
│   ├── sample-context.json        # Bối cảnh mẫu hệ thống điểm danh HESD
│   └── sample-project.md          # File bối cảnh mẫu dạng markdown
├── output/                        # Thư mục chứa tài liệu đặc tả đầu ra
├── src/                           # Các file nguồn của hệ thống
│   ├── adapters/                  # Adapter Stdin/Stdout & client Gemini API
│   ├── pipeline/                  # Bộ điều khiển thực thi và điều phối pipeline
│   ├── prompts/                   # Chỉ thị hệ thống và template prompt
│   ├── stages/                    # Các module quản lý 7 giai đoạn pipeline
│   ├── templates/                 # Schema validate và template đầu ra
│   └── utils/                     # Module tiện ích (JSON parser, helper file system)
├── index.js                       # CLI Entry Point
└── package.json                   # Cấu hình dự án và dependencies
```

### Chi Tiết Các Thư Mục

| Thư mục / File | Mô tả |
| :--- | :--- |
| **[`examples/`](examples/)** | Chứa các tài liệu mẫu dạng JSON và Markdown giúp chạy thử nghiệm nhanh công cụ. |
| **[`output/`](output/)** | Thư mục đầu ra mặc định chứa tài liệu đặc tả (BRD, PRD, SAD, báo cáo, nhật ký). |
| **[`src/adapters/`](src/adapters/)** | Quản lý kết nối: gọi trực tiếp Gemini API hoặc qua giao tiếp Stdin/Stdout cho Agent. |
| **[`src/prompts/`](src/prompts/)** | Lưu trữ hệ thống prompt chỉ thị cho từng bước sinh tài liệu. |
| **[`src/stages/`](src/stages/)** | Các file xử lý logic từ thiết lập bối cảnh, sinh tài liệu cho tới đánh giá chất lượng. |
| **[`index.js`](index.js)** | Điểm chạy CLI chính, hỗ trợ các cấu hình tham số dòng lệnh. |

---

## 🔄 Quy Trình & Các Chế Độ Vận Hành

### Pipeline Thực Thi Gồm 7 Giai Đoạn
```mermaid
graph TD
    A[Bối cảnh đầu vào / sample-context.json] --> B[1. project-setup]
    B --> C[2. requirements-elicitation]
    C --> D[3. brd-generation]
    D --> E[4. prd-generation]
    E --> F[5. sad-generation]
    F --> G[6. quality-check]
    G --> H[7. traceability-validation]
    
    H --> I[output/ Project_BRD.md]
    H --> J[output/ Project_PRD.md]
    H --> K[output/ Project_SAD.md]
    H --> L[output/ Project_QualityReport.md]
    H --> M[output/ Project_TraceabilityMatrix.md]
```

### 2 Chế Độ Vận Hành Chi Tiết
1.  **Chế độ Stdin (Mặc định)**: Nhận giao thức JSON line thông qua luồng nhập/xuất chuẩn. Thiết kế dành cho các Agent AI tự động điều khiển quy trình.
2.  **Chế độ Batch**: Đọc trực tiếp từ tệp bối cảnh ngoại tuyến (JSON hoặc Markdown) và chạy toàn bộ quy trình để lưu tài liệu trực tiếp vào thư mục đầu ra.

---

## ⚙️ Tham Số CLI

Cấu hình công cụ thông qua các tham số dòng lệnh sau:

| Tham số | Chế độ | Mặc định | Mô tả |
| :--- | :--- | :--- | :--- |
| `--mode <stdin\|batch>` | Stdin / Batch | `stdin` | Chế độ vận hành. Tự chuyển sang `batch` nếu chỉ định `--context`. |
| `--context <path>` | Batch | `null` | Đường dẫn đến tệp bối cảnh JSON hoặc Markdown của dự án. |
| `--project <name>` | Tất cả | `MyProject` | Tên dự án (tự động lấy từ tên tệp context nếu để trống). |
| `--output <dir>` | Tất cả | `./output` | Đường dẫn thư mục lưu tài liệu đầu ra. |
| `--lang <lang>` | Tất cả | `vi` | Ngôn ngữ tài liệu đặc tả được tạo ra (`vi` hoặc `en`). |
| `--only <stages>` | Tất cả | `null` | Danh sách các giai đoạn muốn chạy riêng biệt (phân tách bằng dấu phẩy). |

---

## 🚀 Hướng Dẫn Bắt Đầu

### 👥 Cài đặt
Cài đặt dependencies:
```bash
npm install
```

### 🤖 Chạy Thử Nghiệm Dự Án Mẫu (Chế độ Batch)
Chạy công cụ với dự án điểm danh học sinh thông minh HESD mẫu để sinh bộ tài liệu đầy đủ:
```bash
node index.js --mode batch --context ./examples/sample-context.json --project HESDSystem
```
Hoặc chạy trực tiếp với file markdown context:
```bash
npx vm ./examples/sample-project.md
```

### 📁 Output Sinh Ra (trong thư mục `output/`)
- `HESDSystem_BRD.md`: Tài liệu Business Requirements Document.
- `HESDSystem_PRD.md`: Tài liệu Product Requirements Document.
- `HESDSystem_SAD.md`: Tài liệu Software Architecture Document.
- `HESDSystem_QualityReport.md`: Báo cáo đánh giá chất lượng ISO 29148.
- `HESDSystem_TraceabilityMatrix.md`: Ma trận truy vết yêu cầu & kiến trúc.
- `HESDSystem_data.json`: Toàn bộ dữ liệu cấu trúc tích lũy của hệ thống.
- `HESDSystem_state.json`: Log trạng thái lưu vết pipeline.

### 🧪 Chạy Unit Test
Chạy kiểm thử:
```bash
npm test
```

---

## 📚 Tài Liệu Tham Khảo Khoa Học
*   **ISO/IEC/IEEE 29148:2018** (Requirements Engineering)
*   **SWEBOK V4.0 (2024)** (Software Requirements KA)
*   **IIBA BABOK Guide v3** (Requirements Classification Schema)
*   **ISO/IEC/IEEE 42010:2022** (Architecture Description)
*   **Paul Clements et al.** (Views and Beyond Architecture Documentation)
*   **Simon Brown** (C4 Model)
*   **arc42** (Architecture Template)
*   **Gotel & Finkelstein (1994)** (Requirements Traceability Problem)

</details>

---
