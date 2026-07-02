/**
 * Stage 5: SAD Generation.
 * Orchestrates the generation of 6 SAD sections sequentially.
 * Ref: ISO 42010 [R6], Clements V&B [R7], C4 Model [R8], arc42 [R9].
 */

import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { writeMarkdown } from '../output/markdownWriter.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Load sub-stage schemas
const sadSchema = JSON.parse(await fs.readFile(new URL('../templates/schemas/sadSchema.json', import.meta.url), 'utf-8'));

/**
 * Stage 5 Handler
 * @param {import('../state/stateManager.js').default} stateManager
 * @param {import('../pipeline/stageRunner.js').default} stageRunner
 * @param {import('../adapters/modelAdapter.js').ModelAdapter} adapter
 * @param {Object} options
 */
export async function sadGenerationHandler(stateManager, stageRunner, adapter, options) {
  const sections = [
    { key: 'systemOverview', name: 'systemOverview', displayName: 'System Overview', file: 'systemOverview.md' },
    { key: 'componentDesign', name: 'componentDesign', displayName: 'Component Design', file: 'componentDesign.md' },
    { key: 'dataArchitecture', name: 'dataArchitecture', displayName: 'Data Architecture', file: 'dataArchitecture.md' },
    { key: 'integrationApi', name: 'integrationApi', displayName: 'Integration & API Design', file: 'integrationApiDesign.md' },
    { key: 'deploymentView', name: 'deploymentView', displayName: 'Deployment View', file: 'deploymentView.md' },
    { key: 'architectureDecisions', name: 'architectureDecisions', displayName: 'Architecture Decisions (ADR)', file: 'architectureDecisions.md' }
  ];

  const results = {};
  const files = [];

  for (const sec of sections) {
    const promptPath = path.join(__dirname, '../prompts/system/sad', sec.file);
    const systemPromptTemplate = await fs.readFile(promptPath, 'utf-8');

    const subStageDef = {
      name: `sad-${sec.name}`,
      displayName: `SAD: ${sec.displayName}`,
      stateKey: `sad.${sec.key}`,
      outputType: 'json',
      outputSchema: sadSchema.properties[sec.key],
      buildSystemPrompt: () => systemPromptTemplate,
      buildUserPrompt: (state) => {
        return `Project Overview: ${JSON.stringify(state.projectOverview, null, 2)}\n\n` +
               `System Context: ${JSON.stringify(state.context, null, 2)}\n\n` +
               `BRD Requirements: ${JSON.stringify(state.brd, null, 2)}\n\n` +
               `PRD Requirements: ${JSON.stringify(state.prd, null, 2)}\n\n` +
               `Current SAD Progress: ${JSON.stringify(state.sad, null, 2)}\n\n` +
               `Generate the section "${sec.displayName}" in raw JSON. Only output JSON.`;
      }
    };

    const res = await stageRunner.execute(subStageDef, stateManager, adapter);
    if (!res.success) {
      throw new Error(`Failed to generate SAD section: ${sec.displayName}. Error: ${res.error}`);
    }
    results[sec.key] = res.data;
  }

  // Render SAD to Markdown
  const markdownContent = renderSADMarkdown(stateManager.getState());
  const outputPath = path.join(options.outputDir, `${options.projectName}_SAD.md`);
  await writeMarkdown(outputPath, markdownContent);
  files.push(outputPath);

  return { success: true, files };
}

function renderSADMarkdown(state) {
  const { projectOverview, sad } = state;
  let md = `# Software Architecture Document (SAD)\n\n`;
  md += `## Document Metadata\n`;
  md += `- **System Name:** ${projectOverview?.name || 'N/A'}\n`;
  md += `- **Version:** ${projectOverview?.version || '1.0.0'}\n`;
  md += `- **Date:** ${new Date().toISOString().split('T')[0]}\n\n`;

  md += `## 1. System Overview\n`;
  md += `### 1.1 Architectural Vision\n${sad.systemOverview?.vision || 'N/A'}\n\n`;
  md += `### 1.2 Architectural Style\n${sad.systemOverview?.style || 'N/A'}\n\n`;
  md += `### 1.3 Technology Stack\n`;
  if (sad.systemOverview?.techStack) {
    const ts = sad.systemOverview.techStack;
    md += `- **Frontend:** ${(ts.frontend || []).join(', ')}\n`;
    md += `- **Backend:** ${(ts.backend || []).join(', ')}\n`;
    md += `- **Database:** ${(ts.database || []).join(', ')}\n`;
    md += `- **Infrastructure:** ${(ts.infra || []).join(', ')}\n`;
  }
  md += `\n### 1.4 C4 System Context\n`;
  md += `${sad.systemOverview?.c4Context?.description || 'N/A'}\n`;
  md += `\n**External Systems:**\n`;
  sad.systemOverview?.c4Context?.externalSystems?.forEach(sys => {
    md += `- **${sys.name}** (${sys.type}): ${sys.purpose}\n`;
  });
  md += `\n### 1.5 C4 Containers\n`;
  sad.systemOverview?.c4Containers?.forEach(c => {
    md += `- **${c.name}** (${c.technology}): ${c.description} (*Responsibility: ${c.responsibility}*)\n`;
  });
  md += `\n`;

  md += `## 2. Component Design (Module View)\n`;
  md += `### 2.1 Component Catalog\n`;
  md += `| ID | Name | Container | Responsibility | Traces From |\n`;
  md += `| --- | --- | --- | --- | --- |\n`;
  sad.componentDesign?.components?.forEach(c => {
    md += `| ${c.id} | ${c.name} | ${c.containerRef} | ${c.responsibility} | ${(c.tracesFrom || []).join(', ')} |\n`;
  });
  md += `\n### 2.2 Design Patterns\n`;
  sad.componentDesign?.patterns?.forEach(pat => md += `- ${pat}\n`);
  md += `\n`;

  md += `## 3. Data Architecture\n`;
  md += `- **Database Type:** ${sad.dataArchitecture?.dbType || 'N/A'}\n\n`;
  md += `### 3.1 Logical Entities\n`;
  sad.dataArchitecture?.entities?.forEach(e => {
    md += `#### Entity: ${e.name}\n`;
    md += `${e.description}\n`;
    md += `| Attribute | Type | Constraints |\n`;
    md += `| --- | --- | --- |\n`;
    e.attributes?.forEach(a => {
      md += `| ${a.name} | ${a.dataType} | ${(a.constraints || []).join(', ')} |\n`;
    });
    md += `\n`;
  });
  md += `### 3.2 Data Flows\n`;
  sad.dataArchitecture?.dataFlows?.forEach(df => md += `- ${df}\n`);
  md += `\n### 3.3 Security & Encryption\n${sad.dataArchitecture?.security || 'N/A'}\n\n`;

  md += `## 4. Integration & API Design\n`;
  md += `- **Protocol:** ${sad.integrationApi?.protocol || 'N/A'}\n`;
  md += `- **Authentication:** ${sad.integrationApi?.auth || 'N/A'}\n\n`;
  md += `### 4.1 Endpoints\n`;
  md += `| ID | Method | Path | Description | Component Ref |\n`;
  md += `| --- | --- | --- | --- | --- |\n`;
  sad.integrationApi?.endpoints?.forEach(ep => {
    md += `| ${ep.id} | ${ep.method} | ${ep.path} | ${ep.description} | ${ep.componentRef} |\n`;
  });
  md += `\n`;

  md += `## 5. Deployment View (Allocation)\n`;
  md += `- **Deployment Model:** ${sad.deploymentView?.model || 'N/A'}\n\n`;
  md += `### 5.1 Environments\n`;
  sad.deploymentView?.environments?.forEach(env => {
    md += `#### Environment: ${env.name}\n`;
    md += `- **Infrastructure:** ${env.infraDescription}\n`;
    md += `- **Containers Deployed:** ${(env.containersDeployed || []).join(', ')}\n\n`;
  });
  md += `### 5.2 Backup & Disaster Recovery\n${sad.deploymentView?.backupRecovery || 'N/A'}\n\n`;

  md += `## 6. Architecture Decisions (ADR)\n`;
  sad.architectureDecisions?.forEach(adr => {
    md += `### ${adr.id}: ${adr.title}\n`;
    md += `- **Status:** ${adr.status}\n`;
    md += `- **Context:** ${adr.context}\n`;
    md += `- **Decision:** ${adr.decision}\n`;
    md += `- **Consequences:** ${adr.consequences}\n\n`;
  });

  return md;
}

export default sadGenerationHandler;
