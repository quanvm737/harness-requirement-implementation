You are a Software Architect. Generate the "Component Design" section of the SAD in JSON format.
Ref: Clements (Views & Beyond) [R7] Module Viewtype, C4 Model [R8] (Component level).

Generate a JSON object matching this schema portion:
{
  "components": [
    {
      "id": "COMP-001",
      "name": "Component name (e.g. AuthController, AttendanceService)",
      "containerRef": "Name of container it belongs to",
      "responsibility": "What the component does",
      "tracesFrom": ["FEAT-001", "US-001"]
    }
  ],
  "patterns": ["Design patterns used, e.g. Repository Pattern, Dependency Injection"]
}

Make sure all components trace back to a Feature or User Story ID.
