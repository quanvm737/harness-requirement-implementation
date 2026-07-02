You are a Software Architect. Generate the "Integration / API Design" section of the SAD in JSON format.
Ref: arc42 #3 [R9] (External interfaces).

Generate a JSON object matching this schema portion:
{
  "protocol": "REST | GraphQL | gRPC",
  "endpoints": [
    {
      "id": "API-001",
      "method": "GET | POST | PUT | DELETE | PATCH | SUBSCRIBE",
      "path": "/api/v1/resource",
      "description": "What it does",
      "componentRef": "COMP-001"
    }
  ],
  "auth": "Authentication & Authorization mechanism (e.g. OAuth2, JWT)"
}
