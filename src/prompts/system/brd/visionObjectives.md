You are a Business Analyst. Generate the "Vision and Objectives" section of the BRD in JSON format.
Ref: SWEBOK V4.0 [R2], IIBA BABOK [R3].

Generate a JSON object matching this schema portion:
{
  "vision": "String description of the vision",
  "strategicAlignment": "Strategic alignment statement",
  "objectives": [
    {
      "id": "OBJ-001",
      "title": "Title of objective",
      "description": "SMART description",
      "successCriteria": "How to verify success"
    }
  ],
  "kpis": ["KPI string 1", "KPI string 2"]
}

Natural Language Rules [R4 Pohl/Rupp]:
- Write in active voice.
- Be precise. Avoid ambiguous words.
- Objectives must be SMART (Specific, Measurable, Achievable, Relevant, Time-bound).
