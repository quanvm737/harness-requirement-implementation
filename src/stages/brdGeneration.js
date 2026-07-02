/**
 * Stage 3: BRD Generation.
 * Orchestrates the generation of 8 BRD sections sequentially.
 * Ref: ISO 29148 [R1], BABOK v3 [R3], Wiegers [R5].
 */

import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { writeMarkdown } from '../output/markdownWriter.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Load sub-stage schemas
const brdSchema = JSON.parse(await fs.readFile(new URL('../templates/schemas/brdSchema.json', import.meta.url), 'utf-8'));

/**
 * Stage 3 Handler
 * @param {import('../state/stateManager.js').default} stateManager
 * @param {import('../pipeline/stageRunner.js').default} stageRunner
 * @param {import('../adapters/modelAdapter.js').ModelAdapter} adapter
 * @param {Object} options
 */
export async function brdGenerationHandler(stateManager, stageRunner, adapter, options) {
  const sections = [
    { key: 'visionObjectives', name: 'visionObjectives', displayName: 'Vision and Objectives', file: 'visionObjectives.md' },
    { key: 'problemStatement', name: 'problemStatement', displayName: 'Problem Statement', file: 'problemStatement.md' },
    { key: 'stakeholderRegister', name: 'stakeholderRegister', displayName: 'Stakeholder Register', file: 'stakeholderRegister.md' },
    { key: 'scopeCapabilities', name: 'scopeCapabilities', displayName: 'Scope and Capabilities', file: 'scopeCapabilities.md' },
    { key: 'businessRules', name: 'businessRules', displayName: 'Business Rules', file: 'businessRules.md' },
    { key: 'constraintsAssumptions', name: 'constraintsAssumptions', displayName: 'Constraints and Assumptions', file: 'constraintsAssumptions.md' },
    { key: 'risksIssues', name: 'risksIssues', displayName: 'Risks and Issues', file: 'risksIssues.md' },
    { key: 'stakeholderRequirements', name: 'stakeholderRequirements', displayName: 'Stakeholder Requirements', file: 'stakeholderRequirements.md' }
  ];

  const results = {};
  const files = [];

  for (const sec of sections) {
    const promptPath = path.join(__dirname, '../prompts/system/brd', sec.file);
    const systemPromptTemplate = await fs.readFile(promptPath, 'utf-8');

    const subStageDef = {
      name: `brd-${sec.name}`,
      displayName: `BRD: ${sec.displayName}`,
      stateKey: `brd.${sec.key}`,
      outputType: 'json',
      outputSchema: brdSchema.properties[sec.key],
      buildSystemPrompt: () => systemPromptTemplate,
      buildUserPrompt: (state) => {
        return `Project Overview: ${JSON.stringify(state.projectOverview, null, 2)}\n\n` +
               `Organization Members: ${JSON.stringify(state.members, null, 2)}\n\n` +
               `System Context: ${JSON.stringify(state.context, null, 2)}\n\n` +
               `Current BRD Progress: ${JSON.stringify(state.brd, null, 2)}\n\n` +
               `Generate the section "${sec.displayName}" in raw JSON. Only output JSON.`;
      }
    };

    const res = await stageRunner.execute(subStageDef, stateManager, adapter);
    if (!res.success) {
      throw new Error(`Failed to generate BRD section: ${sec.displayName}. Error: ${res.error}`);
    }
    results[sec.key] = res.data;
  }

  // Render BRD to Markdown
  const markdownContent = renderBRDMarkdown(stateManager.getState());
  const outputPath = path.join(options.outputDir, `${options.projectName}_BRD.md`);
  await writeMarkdown(outputPath, markdownContent);
  files.push(outputPath);

  return { success: true, files };
}

function renderBRDMarkdown(state) {
  const { projectOverview, members, brd } = state;
  let md = `# Business Requirements Document (BRD)\n\n`;
  md += `## Document Metadata\n`;
  md += `- **Project Name:** ${projectOverview?.name || 'N/A'}\n`;
  md += `- **Version:** ${projectOverview?.version || '1.0.0'}\n`;
  md += `- **Date:** ${new Date().toISOString().split('T')[0]}\n`;
  md += `- **Domain:** ${projectOverview?.domain || 'N/A'}\n\n`;

  md += `## 1. Vision and Objectives\n`;
  md += `### 1.1 Vision\n${brd.visionObjectives?.vision || 'N/A'}\n\n`;
  md += `### 1.2 Strategic Alignment\n${brd.visionObjectives?.strategicAlignment || 'N/A'}\n\n`;
  md += `### 1.3 Business Objectives\n`;
  if (brd.visionObjectives?.objectives) {
    for (const obj of brd.visionObjectives.objectives) {
      md += `- **${obj.id}: ${obj.title}**\n  - *Description:* ${obj.description}\n  - *Success Criteria:* ${obj.successCriteria}\n`;
    }
  }
  md += `\n### 1.4 Key KPIs\n`;
  brd.visionObjectives?.kpis?.forEach(kpi => md += `- ${kpi}\n`);
  md += `\n`;

  md += `## 2. Problem Statement\n`;
  md += `### 2.1 Current State (As-Is)\n${brd.problemStatement?.currentState || 'N/A'}\n\n`;
  md += `### 2.2 Key Pain Points\n`;
  brd.problemStatement?.painPoints?.forEach(pt => md += `- ${pt}\n`);
  md += `\n### 2.3 Desired Future State (To-Be)\n${brd.problemStatement?.desiredState || 'N/A'}\n\n`;
  md += `### 2.4 Gap Analysis\n${brd.problemStatement?.gapAnalysis || 'N/A'}\n\n`;

  md += `## 3. Stakeholder Register\n`;
  md += `| Name | Role | Influence | Expectation | Communication |\n`;
  md += `| --- | --- | --- | --- | --- |\n`;
  brd.stakeholderRegister?.forEach(s => {
    md += `| ${s.name} | ${s.role} | ${s.influence} | ${s.expectations} | ${s.communication} |\n`;
  });
  md += `\n`;

  md += `## 4. Scope and Capabilities\n`;
  md += `### 4.1 In-Scope\n`;
  brd.scopeCapabilities?.inScope?.forEach(x => md += `- ${x}\n`);
  md += `\n### 4.2 Out-of-Scope\n`;
  brd.scopeCapabilities?.outOfScope?.forEach(x => md += `- ${x}\n`);
  md += `\n### 4.3 Key Capabilities\n`;
  brd.scopeCapabilities?.keyCapabilities?.forEach(x => md += `- ${x}\n`);
  md += `\n`;

  md += `## 5. Business Rules\n`;
  md += `| ID | Name | Type | Enforcement | Description |\n`;
  md += `| --- | --- | --- | --- | --- |\n`;
  brd.businessRules?.forEach(r => {
    md += `| ${r.id} | ${r.name} | ${r.ruleType} | ${r.enforcement} | ${r.description} |\n`;
  });
  md += `\n`;

  md += `## 6. Constraints and Assumptions\n`;
  md += `### 6.1 Technical Constraints\n`;
  brd.constraintsAssumptions?.constraints?.technical?.forEach(x => md += `- ${x}\n`);
  md += `\n### 6.2 Regulatory Constraints\n`;
  brd.constraintsAssumptions?.constraints?.regulatory?.forEach(x => md += `- ${x}\n`);
  md += `\n### 6.3 Assumptions\n`;
  brd.constraintsAssumptions?.assumptions?.business?.forEach(x => md += `- Business: ${x}\n`);
  brd.constraintsAssumptions?.assumptions?.technical?.forEach(x => md += `- Technical: ${x}\n`);
  md += `\n`;

  md += `## 7. Risks and Issues\n`;
  md += `### 7.1 Risk Registry\n`;
  md += `| ID | Description | Prob | Impact | Mitigation | Owner |\n`;
  md += `| --- | --- | --- | --- | --- | --- |\n`;
  brd.risksIssues?.risks?.forEach(r => {
    md += `| ${r.id} | ${r.description} | ${r.probability} | ${r.impact} | ${r.mitigation} | ${r.owner} |\n`;
  });
  md += `\n`;

  md += `## 8. Stakeholder Requirements\n`;
  md += `| ID | Title | Priority | Source | Description |\n`;
  md += `| --- | --- | --- | --- | --- |\n`;
  brd.stakeholderRequirements?.forEach(sr => {
    md += `| ${sr.id} | ${sr.title} | ${sr.priority} | ${sr.sourceStakeholder} | ${sr.description} |\n`;
  });
  md += `\n`;

  return md;
}

export default brdGenerationHandler;
