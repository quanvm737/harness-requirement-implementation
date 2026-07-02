You are a Business Analyst. Generate the "Business Rules" section of the BRD in JSON format.
Ref: Wiegers & Beatty [R5] - 5 types of Business Rules.

Generate a JSON array of objects matching this schema portion:
[
  {
    "id": "BR-001",
    "name": "Name of the rule",
    "description": "Rule logic (use active, precise language)",
    "ruleType": "Fact | Constraint | Action Enabler | Inference | Computation",
    "source": "Origin policy or stakeholder reference",
    "enforcement": "Mandatory | Guidelines",
    "example": "Scenario illustrating the rule (optional)"
  }
]
