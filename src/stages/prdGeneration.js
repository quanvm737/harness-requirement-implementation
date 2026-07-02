/**
 * Stage 4: PRD Generation.
 * Orchestrates the generation of 4 PRD sections sequentially.
 * Ref: ISO 29148 [R1], Pohl/Rupp [R4], Wiegers [R5].
 */

import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { writeMarkdown } from '../output/markdownWriter.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Load sub-stage schemas
const prdSchema = JSON.parse(await fs.readFile(new URL('../templates/schemas/prdSchema.json', import.meta.url), 'utf-8'));

/**
 * Stage 4 Handler
 * @param {import('../state/stateManager.js').default} stateManager
 * @param {import('../pipeline/stageRunner.js').default} stageRunner
 * @param {import('../adapters/modelAdapter.js').ModelAdapter} adapter
 * @param {Object} options
 */
export async function prdGenerationHandler(stateManager, stageRunner, adapter, options) {
  const sections = [
    { key: 'productFeatures', name: 'productFeatures', displayName: 'Product Features', file: 'productFeatures.md' },
    { key: 'userStories', name: 'userStories', displayName: 'User Stories & Use Cases', file: 'userStoriesUseCases.md' },
    { key: 'uiuxRequirements', name: 'uiuxRequirements', displayName: 'UI/UX Requirements', file: 'uiUxRequirements.md' },
    { key: 'acceptanceCriteria', name: 'acceptanceCriteria', displayName: 'Acceptance Criteria', file: 'acceptanceCriteria.md' }
  ];

  const results = {};
  const files = [];

  for (const sec of sections) {
    const promptPath = path.join(__dirname, '../prompts/system/prd', sec.file);
    const systemPromptTemplate = await fs.readFile(promptPath, 'utf-8');

    const subStageDef = {
      name: `prd-${sec.name}`,
      displayName: `PRD: ${sec.displayName}`,
      stateKey: `prd.${sec.key}`,
      outputType: 'json',
      outputSchema: prdSchema.properties[sec.key],
      buildSystemPrompt: () => systemPromptTemplate,
      buildUserPrompt: (state) => {
        return `Project Overview: ${JSON.stringify(state.projectOverview, null, 2)}\n\n` +
               `System Context: ${JSON.stringify(state.context, null, 2)}\n\n` +
               `BRD Requirements: ${JSON.stringify(state.brd, null, 2)}\n\n` +
               `Current PRD Progress: ${JSON.stringify(state.prd, null, 2)}\n\n` +
               `Generate the section "${sec.displayName}" in raw JSON. Only output JSON.`;
      }
    };

    const res = await stageRunner.execute(subStageDef, stateManager, adapter);
    if (!res.success) {
      throw new Error(`Failed to generate PRD section: ${sec.displayName}. Error: ${res.error}`);
    }
    results[sec.key] = res.data;
  }

  // Render PRD to Markdown
  const markdownContent = renderPRDMarkdown(stateManager.getState());
  const outputPath = path.join(options.outputDir, `${options.projectName}_PRD.md`);
  await writeMarkdown(outputPath, markdownContent);
  files.push(outputPath);

  return { success: true, files };
}

function renderPRDMarkdown(state) {
  const { projectOverview, prd } = state;
  let md = `# Product Requirements Document (PRD)\n\n`;
  md += `## Document Metadata\n`;
  md += `- **Product Name:** ${projectOverview?.name || 'N/A'}\n`;
  md += `- **Version:** ${projectOverview?.version || '1.0.0'}\n`;
  md += `- **Date:** ${new Date().toISOString().split('T')[0]}\n\n`;

  md += `## 1. Product Features\n`;
  md += `| ID | Title | Priority | Verification | Rationale | Traces From |\n`;
  md += `| --- | --- | --- | --- | --- | --- |\n`;
  prd.productFeatures?.forEach(f => {
    md += `| ${f.id} | ${f.title} | ${f.priority} | ${f.verificationMethod} | ${f.rationale} | ${(f.tracesFrom || []).join(', ')} |\n`;
  });
  md += `\n`;

  md += `## 2. User Stories & Use Cases\n`;
  prd.userStories?.forEach(us => {
    md += `### ${us.id}: ${us.story}\n`;
    md += `- **Preconditions:** ${us.preconditions}\n`;
    md += `- **Main Flow:**\n`;
    us.mainFlow?.forEach(step => md += `  ${step}\n`);
    if (us.alternativeFlows && us.alternativeFlows.length > 0) {
      md += `- **Alternative Flows:**\n`;
      us.alternativeFlows.forEach(af => {
        md += `  - *Condition: ${af.condition}*\n`;
        af.steps?.forEach(step => md += `    ${step}\n`);
      });
    }
    if (us.exceptionFlows && us.exceptionFlows.length > 0) {
      md += `- **Exception Flows:**\n`;
      us.exceptionFlows.forEach(ef => {
        md += `  - *Condition: ${ef.condition}*\n`;
        ef.steps?.forEach(step => md += `    ${step}\n`);
      });
    }
    md += `- **Postconditions:** ${us.postconditions}\n`;
    md += `- **Traces From:** ${(us.tracesFrom || []).join(', ')}\n\n`;
  });

  md += `## 3. UI/UX Requirements\n`;
  md += `### 3.1 Personas\n`;
  prd.uiuxRequirements?.personas?.forEach(p => {
    md += `- **${p.name}** (${p.role})\n`;
    md += `  - *Needs:*\n`;
    p.needs?.forEach(n => md += `    - ${n}\n`);
    md += `  - *Pain Points:*\n`;
    p.painPoints?.forEach(pt => md += `    - ${pt}\n`);
  });
  md += `\n### 3.2 User Journeys\n`;
  prd.uiuxRequirements?.userJourneys?.forEach(uj => md += `- ${uj}\n`);
  md += `\n### 3.3 Screen List\n`;
  prd.uiuxRequirements?.screenList?.forEach(scr => md += `- ${scr}\n`);
  md += `\n### 3.4 Navigation Flow\n${prd.uiuxRequirements?.navigationFlow || 'N/A'}\n\n`;
  md += `### 3.5 Accessibility Requirements\n`;
  prd.uiuxRequirements?.accessibility?.forEach(acc => md += `- ${acc}\n`);
  md += `\n`;

  md += `## 4. Acceptance Criteria\n`;
  md += `| ID | Story Ref | Criteria | Expected Result |\n`;
  md += `| --- | --- | --- | --- |\n`;
  prd.acceptanceCriteria?.forEach(ac => {
    md += `| ${ac.id} | ${ac.storyRef} | ${ac.criteria} | ${ac.expectedResult} |\n`;
  });
  md += `\n`;

  return md;
}

export default prdGenerationHandler;
