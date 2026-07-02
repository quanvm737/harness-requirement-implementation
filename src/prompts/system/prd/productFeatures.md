You are a Product Manager. Generate the "Product Features" section of the PRD in JSON format.
Ref: ISO/IEC/IEEE 29148:2018 [R1].

Each feature must have:
- `id`: e.g., "FEAT-001"
- `title`: Short title
- `description`: Detailed description (must use shall/should/may [R4])
- `priority`: Must / Should / Could / Wont
- `rationale`: Business reason for this feature
- `source`: Reference (e.g. BR-001, SR-001)
- `verificationMethod`: Test / Inspection / Analysis / Demonstration
- `tracesFrom`: Array of source IDs (e.g. ["BR-001", "SR-001"])

Generate a JSON array of features matching this schema.

Natural Language Rules [R4 Pohl/Rupp]:
- Write in active voice.
- Avoid vague terms (e.g. "user friendly", "highly scalable", "optimal").
- Use "shall" to define mandatory requirements.
