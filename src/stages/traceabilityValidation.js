/**
 * Stage 7: Traceability Validation.
 * Programmatic bidirectional validation of requirements.
 * Ref: Gotel & Finkelstein [R10].
 */

import path from 'path';
import { fileURLToPath } from 'url';
import { writeMarkdown } from '../output/markdownWriter.js';

/**
 * Stage 7 Handler
 * @param {import('../state/stateManager.js').default} stateManager
 * @param {import('../pipeline/stageRunner.js').default} stageRunner
 * @param {import('../adapters/modelAdapter.js').ModelAdapter} adapter
 * @param {Object} options
 */
export async function traceabilityValidationHandler(stateManager, stageRunner, adapter, options) {
  const state = stateManager.getState();
  const report = validateTraceability(state);

  await stateManager.set('traceability', report);

  // Write Traceability Matrix Markdown
  const markdown = renderTraceabilityMarkdown(state, report);
  const outputPath = path.join(options.outputDir, `${options.projectName}_TraceabilityMatrix.md`);
  await writeMarkdown(outputPath, markdown);

  return { success: report.brokenLinks.length === 0, files: [outputPath] };
}

function validateTraceability(state) {
  const brokenLinks = [];
  const matrix = [];

  const brs = state.brd?.businessRules || [];
  const srs = state.brd?.stakeholderRequirements || [];
  const feats = state.prd?.productFeatures || [];
  const stories = state.prd?.userStories || [];
  const acs = state.prd?.acceptanceCriteria || [];
  const components = state.sad?.componentDesign?.components || [];
  const apis = state.sad?.integrationApi?.endpoints || [];

  // 1. Forward validation: Business Rules -> Features
  brs.forEach(br => {
    const mapsTo = feats.filter(f => f.tracesFrom?.includes(br.id));
    if (mapsTo.length === 0) {
      brokenLinks.push({
        from: br.id,
        to: 'Feature',
        type: 'Forward Trace Broken',
        description: `Business Rule ${br.id} is not mapped to any Product Feature.`
      });
    } else {
      mapsTo.forEach(f => {
        matrix.push({ br: br.id, sr: '', feat: f.id, us: '', ac: '', comp: '' });
      });
    }
  });

  // 2. Forward validation: Stakeholder Requirements -> Features
  srs.forEach(sr => {
    const mapsTo = feats.filter(f => f.tracesFrom?.includes(sr.id));
    if (mapsTo.length === 0) {
      brokenLinks.push({
        from: sr.id,
        to: 'Feature',
        type: 'Forward Trace Broken',
        description: `Stakeholder Requirement ${sr.id} is not mapped to any Product Feature.`
      });
    }
  });

  // 3. Backward validation: Features -> BR / SR
  feats.forEach(f => {
    const links = f.tracesFrom || [];
    if (links.length === 0) {
      brokenLinks.push({
        from: f.id,
        to: 'BR/SR',
        type: 'Backward Trace Broken',
        description: `Product Feature ${f.id} has no tracesFrom source specified.`
      });
    } else {
      links.forEach(srcId => {
        const isBR = srcId.startsWith('BR-');
        const isSR = srcId.startsWith('SR-');
        const exists = isBR ? brs.some(b => b.id === srcId) : (isSR ? srs.some(s => s.id === srcId) : false);
        if (!exists) {
          brokenLinks.push({
            from: f.id,
            to: srcId,
            type: 'Invalid Reference',
            description: `Product Feature ${f.id} references non-existent source: ${srcId}.`
          });
        }
      });
    }
  });

  // 4. Feature -> User Story mapping
  stories.forEach(us => {
    const links = us.tracesFrom || [];
    if (links.length === 0) {
      brokenLinks.push({
        from: us.id,
        to: 'Feature',
        type: 'Backward Trace Broken',
        description: `User Story ${us.id} does not trace from any Feature.`
      });
    } else {
      links.forEach(fId => {
        const exists = feats.some(f => f.id === fId);
        if (!exists) {
          brokenLinks.push({
            from: us.id,
            to: fId,
            type: 'Invalid Reference',
            description: `User Story ${us.id} references non-existent Feature: ${fId}.`
          });
        }
      });
    }
  });

  // 5. User Story -> Acceptance Criteria
  acs.forEach(ac => {
    const usExists = stories.some(us => us.id === ac.storyRef);
    if (!usExists) {
      brokenLinks.push({
        from: ac.id,
        to: ac.storyRef,
        type: 'Invalid Reference',
        description: `Acceptance Criteria ${ac.id} references non-existent User Story: ${ac.storyRef}.`
      });
    }
  });

  // 6. Components -> User Story / Feature
  components.forEach(comp => {
    const links = comp.tracesFrom || [];
    if (links.length === 0) {
      brokenLinks.push({
        from: comp.id,
        to: 'Feature/US',
        type: 'Backward Trace Broken',
        description: `Component ${comp.id} does not trace from any Feature or User Story.`
      });
    } else {
      links.forEach(refId => {
        const isFeat = refId.startsWith('FEAT-');
        const isUS = refId.startsWith('US-');
        const exists = isFeat ? feats.some(f => f.id === refId) : (isUS ? stories.some(s => s.id === refId) : false);
        if (!exists) {
          brokenLinks.push({
            from: comp.id,
            to: refId,
            type: 'Invalid Reference',
            description: `Component ${comp.id} references non-existent element: ${refId}.`
          });
        }
      });
    }
  });

  // 7. API -> Component
  apis.forEach(api => {
    const compExists = components.some(c => c.id === api.componentRef);
    if (!compExists) {
      brokenLinks.push({
        from: api.id,
        to: api.componentRef,
        type: 'Invalid Reference',
        description: `API ${api.id} references non-existent Component: ${api.componentRef}.`
      });
    }
  });

  return { brokenLinks, totalLinks: matrix.length };
}

function renderTraceabilityMarkdown(state, report) {
  let md = `# Traceability Matrix Report\n\n`;
  md += `Ref: Gotel & Finkelstein "An analysis of the requirements traceability problem" [R10].\n\n`;

  md += `## 1. Audit Summary\n`;
  md += `- **Total Traceability Gaps:** ${report.brokenLinks.length}\n`;
  md += `- **Status:** ${report.brokenLinks.length === 0 ? '✅ COMPLIANT' : '⚠️ NON-COMPLIANT'}\n\n`;

  if (report.brokenLinks.length > 0) {
    md += `### 1.1 Traceability Gaps Found\n`;
    md += `| From ID | Target Ref | Type | Description |\n`;
    md += `| --- | --- | --- | --- |\n`;
    report.brokenLinks.forEach(b => {
      md += `| ${b.from} | ${b.to} | ${b.type} | ${b.description} |\n`;
    });
    md += `\n`;
  }

  // Generate Matrix Tables
  md += `## 2. Bidirectional Traceability Tables\n\n`;

  md += `### 2.1 BRD Business Rules ↔ PRD Features\n`;
  md += `| Business Rule ID | Feature Mapping |\n`;
  md += `| --- | --- |\n`;
  const brs = state.brd?.businessRules || [];
  const feats = state.prd?.productFeatures || [];
  brs.forEach(br => {
    const maps = feats.filter(f => f.tracesFrom?.includes(br.id)).map(f => f.id);
    md += `| ${br.id} | ${maps.join(', ') || '*None*'} |\n`;
  });
  md += `\n`;

  md += `### 2.2 PRD Features ↔ PRD User Stories\n`;
  md += `| Feature ID | User Story Mapping |\n`;
  md += `| --- | --- |\n`;
  const stories = state.prd?.userStories || [];
  feats.forEach(f => {
    const maps = stories.filter(us => us.tracesFrom?.includes(f.id)).map(us => us.id);
    md += `| ${f.id} | ${maps.join(', ') || '*None*'} |\n`;
  });
  md += `\n`;

  md += `### 2.3 PRD Features/Stories ↔ SAD Components\n`;
  md += `| Software Component ID | Traces From (Feature/Story) |\n`;
  md += `| --- | --- |\n`;
  const components = state.sad?.componentDesign?.components || [];
  components.forEach(c => {
    md += `| ${c.id} (${c.name}) | ${(c.tracesFrom || []).join(', ') || '*None*'} |\n`;
  });
  md += `\n`;

  return md;
}

export default traceabilityValidationHandler;
