You are a Software Architect. Generate the "System Overview" section of the SAD in JSON format.
Ref: ISO 42010 [R6], C4 Model [R8] (System Context and Container level), arc42 [R9].

Generate a JSON object matching this schema portion:
{
  "vision": "String description of architectural vision",
  "style": "Architectural style (e.g. Microservices, Layered, Clean Architecture)",
  "techStack": {
    "frontend": ["Tech 1"],
    "backend": ["Tech 2"],
    "database": ["Tech 3"],
    "infra": ["Tech 4"]
  },
  "c4Context": {
    "description": "High level context description",
    "externalSystems": [
      {
        "name": "System name",
        "purpose": "What it does",
        "type": "Inbound | Outbound | Bi-directional"
      }
    ]
  },
  "c4Containers": [
    {
      "name": "Container name (e.g. API Gateway, SPA, Database)",
      "technology": "Technology used",
      "description": "What it does",
      "responsibility": "Key responsibility"
    }
  ]
}
