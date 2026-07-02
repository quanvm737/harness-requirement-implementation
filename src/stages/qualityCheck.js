/**
 * Stage 6: Requirements Quality Check.
 * Audits requirements against the 9 ISO 29148 quality criteria.
 * Ref: ISO/IEC/IEEE 29148:2018 [R1], Pohl & Rupp [R4].
 */

import fs from 'fs/promises';
import path from 'url';
import { writeMarkdown } from '../output/markdownWriter.js';

const promptPath = new URL('../prompts/system/qualityCheck.md', import.meta.url);
const systemPromptTemplate = await fs.readFile(promptPath, 'utf-8');

/**
 * Stage 6 Handler
 * @param {import('../state/stateManager.js').default} stateManager
 * @param {import('../pipeline/stageRunner.js').default} stageRunner
 * @param {import('../adapters/modelAdapter.js').ModelAdapter} adapter
 * @param {Object} options
 */
export async function qualityCheckHandler(stateManager, stageRunner, adapter, options) {
  const files = [];

  const stageDef = {
    name: 'quality-check',
    displayName: 'Requirements Quality Check',
    stateKey: 'qualityReport',
    outputType: 'json',
    buildSystemPrompt: () => systemPromptTemplate,
    buildUserPrompt: (state) => {
      return `Here is the current system specifications data:\n\n` +
             `BRD: ${JSON.stringify(state.brd, null, 2)}\n\n` +
             `PRD: ${JSON.stringify(state.prd, null, 2)}\n\n` +
             `Perform the quality audit and return the JSON audit report.`;
    }
  };

  const res = await stageRunner.execute(stageDef, stateManager, adapter);
  if (!res.success) {
    throw new Error(`Quality check failed: ${res.error}`);
  }

  // Render Quality Report to Markdown
  const markdownContent = renderQualityReportMarkdown(stateManager.getState());
  const outputPath = path.fileURLToPath(new URL(`../../output/${options.projectName}_QualityReport.md`, import.meta.url));
  await writeMarkdown(outputPath, markdownContent);
  files.push(outputPath);

  return { success: true, files };
}

function renderQualityReportMarkdown(state) {
  const { projectOverview, qualityReport } = state;
  let md = `# Requirements Quality Audit Report (ISO 29148)\n\n`;
  md += `## Metadata\n`;
  md += `- **Project:** ${projectOverview?.name || 'N/A'}\n`;
  md += `- **Audit Date:** ${new Date().toISOString().split('T')[0]}\n`;
  md += `- **Compliance Score:** ${(qualityReport?.score * 100).toFixed(1)}%\n\n`;

  md += `## 1. Summary\n${qualityReport?.summary || 'N/A'}\n\n`;

  md += `## 2. Audit Findings & Recommendations\n`;
  if (qualityReport?.findings && qualityReport.findings.length > 0) {
    md += "| Requirement ID | Criteria Violated | Explanation | Recommendation |\n";
    md += "| --- | --- | --- | --- |\n";
    qualityReport.findings.forEach(f => {
      md += `| ${f.requirementId} | ${(f.criteriaViolated || []).join(', ')} | ${f.explanation} | ${f.recommendation} |\n`;
    });
  } else {
    md += `*No quality violations found. All requirements adhere to ISO 29148 standards.*`;
  }
  md += `\n`;

  return md;
}

export default qualityCheckHandler;
