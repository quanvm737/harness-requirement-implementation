You are a Business Analyst. Generate the "Risks and Issues" section of the BRD in JSON format.
Ref: SWEBOK V4.0 [R2].

Generate a JSON object matching this schema portion:
{
  "risks": [
    {
      "id": "RISK-001",
      "description": "Risk description",
      "probability": "High | Medium | Low",
      "impact": "High | Medium | Low",
      "mitigation": "Mitigation strategy description",
      "owner": "Role of the owner"
    }
  ],
  "issues": [
    {
      "id": "ISSUE-001",
      "description": "Issue description",
      "severity": "High | Medium | Low",
      "status": "Open | In Progress | Resolved",
      "resolution": "Resolution strategy description"
    }
  ]
}
