# Requirement Tool — Model Control Harness for BRD, PRD & SAD Generation

This Harness/Orchestrator helps AI agents automatically generate industry-standard software requirements documentation (BRD, PRD, SAD, Quality Report, Traceability Matrix) through a 7-stage pipeline.

The tool is designed based on **10 official scientific reference sources** (ISO/IEC/IEEE 29148, SWEBOK V4.0, IIBA BABOK v3, ISO 42010, arc42, C4 Model, and Gotel & Finkelstein).

---

## 🛠️ Key Features

1. **Rigorous 7-Stage Pipeline**:
   - `project-setup` & `requirements-elicitation`: Set up project information and context.
   - `brd-generation` (8 sections): Generate the Business Requirements Document (vision, rules, stakeholder requirements).
   - `prd-generation` (4 sections): Generate the Product Requirements Document (features, use cases, acceptance criteria).
   - `sad-generation` (6 sections): Generate the Software Architecture Document (C4 views, deployment, ADRs).
   - `quality-check`: Audit the quality of requirements based on **9 ISO 29148 criteria**.
   - `traceability-validation`: Validate and generate a bidirectional traceability matrix.

2. **Agent-to-Agent Communication (Stdin/Stdout)**:
   - Supports the JSON line protocol over stdin/stderr, allowing other agents to control the pipeline easily.

3. **Strict Validation**:
   - Integrated lightweight client-side JSON Schema validator to verify data integrity before transitioning between stages.

---

## 🚀 Usage Instructions

### Installation
```bash
npm install
```

### Run Trial with Sample Data (Batch Mode)
Use the sample context file `examples/sample-context.json` (HESD - Harnessing Educational Smart Attendance System) to generate a complete set of documents:
```bash
node index.js --mode batch --context ./examples/sample-context.json --project HESDSystem
```

### Generated Output (in the `output/` directory)
- `HESDSystem_BRD.md`: Business Requirements Document.
- `HESDSystem_PRD.md`: Product Requirements Document.
- `HESDSystem_SAD.md`: Software Architecture Document.
- `HESDSystem_QualityReport.md`: ISO 29148 quality assessment report.
- `HESDSystem_TraceabilityMatrix.md`: Requirements & architecture traceability matrix.
- `HESDSystem_data.json`: All accumulated structured data of the system.
- `HESDSystem_state.json`: Pipeline state trace logs.

### Run Unit Tests
```bash
npm test
```

---

## 📚 Scientific References
- **ISO/IEC/IEEE 29148:2018** (Requirements Engineering)
- **SWEBOK V4.0 (2024)** (Software Requirements KA)
- **IIBA BABOK Guide v3** (Requirements Classification Schema)
- **ISO/IEC/IEEE 42010:2022** (Architecture Description)
- **Paul Clements et al.** (Views and Beyond Architecture Documentation)
- **Simon Brown** (C4 Model)
- **arc42** (Architecture Template)
- **Gotel & Finkelstein (1994)** (Requirements Traceability Problem)
