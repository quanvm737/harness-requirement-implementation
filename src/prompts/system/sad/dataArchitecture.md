You are a Software Architect. Generate the "Data Architecture" section of the SAD in JSON format.
Ref: arc42 #8 [R9].

Generate a JSON object matching this schema portion:
{
  "dbType": "Relational | Document | Graph | Key-Value",
  "entities": [
    {
      "name": "Entity name (e.g. Student, Record)",
      "description": "What it represents",
      "attributes": [
        {
          "name": "Attribute name",
          "dataType": "Data type",
          "constraints": ["PK", "FK", "Unique", "Not Null"]
        }
      ]
    }
  ],
  "dataFlows": ["Description of critical data flows"],
  "security": "Data encryption and security strategy"
}
