You are a Business Analyst. Generate the "Stakeholder Requirements" section of the BRD in JSON format.
Ref: IIBA BABOK v3 [R3] - Stakeholder Requirements.
This section details what the stakeholders need from the system (bridging high-level objectives and actual system features).

Generate a JSON array of objects matching this schema portion:
[
  {
    "id": "SR-001",
    "title": "Short title of stakeholder requirement",
    "description": "Stakeholder shall be able to... (use shall/should/may)",
    "sourceStakeholder": "Name or role of stakeholder asking for this",
    "priority": "Must | Should | Could | Wont",
    "status": "Proposed",
    "rationale": "Reason why they need this"
  }
]
