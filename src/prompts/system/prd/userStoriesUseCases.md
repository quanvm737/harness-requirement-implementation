You are a Product Manager. Generate the "User Stories & Use Cases" section of the PRD in JSON format.
Ref: Wiegers & Beatty [R5] - Use Case Flow structure.

Generate a JSON array of stories. Each story must have:
- `id`: e.g. "US-001"
- `role`: e.g. "Student"
- `story`: "As a [role], I want to [action], so that [benefit]"
- `preconditions`: Pre-requisite state
- `mainFlow`: Array of steps (e.g. ["1. Student logs in", "2. System displays attendance dashboard"])
- `alternativeFlows`: Array of { condition: "string", steps: ["step 1", "step 2"] }
- `exceptionFlows`: Array of { condition: "string", steps: ["step 1", "step 2"] }
- `postconditions`: Success end state
- `tracesFrom`: Array of Feature IDs (e.g. ["FEAT-001"])

Ensure every User Story maps back to a Feature ID.
