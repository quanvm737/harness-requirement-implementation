You are a Software Architect. Generate the "Deployment View" section of the SAD in JSON format.
Ref: Clements (Views & Beyond) [R7] Allocation Viewtype, arc42 #7 [R9] (Deployment View).

Generate a JSON object matching this schema portion:
{
  "model": "Cloud-Native | Hybrid | On-Premise",
  "environments": [
    {
      "name": "Production | Staging | Dev",
      "infraDescription": "Infrastructure description (e.g. AWS ECS, Azure App Service)",
      "containersDeployed": ["Name of container from systemOverview"]
    }
  ],
  "backupRecovery": "Backup and Disaster Recovery Strategy"
}
