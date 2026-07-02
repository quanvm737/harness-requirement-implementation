/**
 * Stage 2: Requirements Elicitation.
 * Collects full system context: problem, stakeholders, scope, rules, constraints, risks.
 * Ref: SWEBOK V4.0 [R2], Pohl/Rupp [R4].
 */

import fs from 'fs/promises';

const contextSchema = JSON.parse(await fs.readFile(new URL('../templates/schemas/contextSchema.json', import.meta.url), 'utf-8'));

/**
 * Stage 2 Handler
 * @param {import('../state/stateManager.js').default} stateManager
 * @param {import('../pipeline/stageRunner.js').default} stageRunner
 * @param {import('../adapters/modelAdapter.js').ModelAdapter} adapter
 * @param {Object} options
 */
export async function requirementsElicitationHandler(stateManager, stageRunner, adapter, options) {
  if (stateManager.has('context')) {
    return { success: true, files: [] };
  }

  // Handle Markdown description file parsing
  if (options.contextFile && options.contextFile.endsWith('.md')) {
    const mdContent = await fs.readFile(options.contextFile, 'utf-8');
    const promptPath = new URL('../prompts/system/contextExtractor.md', import.meta.url);
    const systemPromptTemplate = await fs.readFile(promptPath, 'utf-8');

    const res = await stageRunner.execute({
      name: 'context-extraction',
      displayName: 'Context Extraction from Markdown',
      stateKey: 'context',
      outputType: 'json',
      outputSchema: contextSchema,
      buildSystemPrompt: () => systemPromptTemplate,
      buildUserPrompt: () => `Here is the raw project description:\n\n${mdContent}\n\nExtract and return the structured JSON context matching the schema.`
    }, stateManager, adapter);

    if (!res.success) {
      throw new Error(`Failed to extract context from markdown: ${res.error}`);
    }

    const extractedContext = res.data;
    if (extractedContext.projectIdentity) {
      await stateManager.set('projectOverview', {
        name: extractedContext.projectIdentity.name,
        domain: extractedContext.projectIdentity.domain,
        type: extractedContext.projectIdentity.type,
        description: extractedContext.projectIdentity.description,
        startDate: new Date().toISOString().split('T')[0],
        targetDate: new Date(Date.now() + 90 * 24 * 3600 * 1000).toISOString().split('T')[0],
        status: 'Draft',
        version: '1.0.0'
      });
    }

    return { success: true, files: [] };
  }

  // Stdin/agent-to-agent protocol
  if (options.mode === 'stdin' || adapter.getModelInfo().name === 'external') {
    adapter.send({
      status: 'need_input',
      stage: 'requirements-elicitation',
      message: 'Please provide complete system context data (projectIdentity, businessProblem, stakeholders, scope, userRoles, businessRules, constraints, risks)',
      schema: contextSchema
    });

    const response = await adapter.receive();
    if (response.action === 'next' || response.data) {
      const data = response.data || response;
      await stateManager.set('context', data, contextSchema);
      return { success: true, files: [] };
    } else {
      throw new Error('Invalid context data received in stdin mode');
    }
  }

  // CLI/Batch mode fallback or loading sample context
  const sampleContextPath = new URL('../../examples/sample-context.json', import.meta.url);
  try {
    const sampleContent = await fs.readFile(sampleContextPath, 'utf-8');
    const data = JSON.parse(sampleContent);
    await stateManager.set('context', data, contextSchema);
    return { success: true, files: [] };
  } catch {
    // If no sample file, use a default fallback
    const fallbackContext = {
      projectIdentity: {
        name: stateManager.get('projectOverview.name') || 'DefaultSystem',
        domain: stateManager.get('projectOverview.domain') || 'General',
        type: stateManager.get('projectOverview.type') || 'new',
        description: stateManager.get('projectOverview.description') || 'Default description'
      },
      businessProblem: {
        currentPainPoints: ["Manual tracking of requirements", "Lack of clear BRD/PRD traceability"],
        impactedParties: ["Product Managers", "Software Engineers", "Business Analysts"],
        businessOpportunity: "Create an automated requirement generation harness to reduce errors by 90%."
      },
      stakeholders: [
        { name: "Sponsor", role: "Product Owner", interest: "Time-to-market", influence: "High" }
      ],
      scope: {
        inScope: ["Requirements elicitation", "BRD generation", "PRD generation", "SAD generation"],
        outOfScope: ["Code generation", "Test case execution"]
      },
      userRoles: [
        { role: "Agent", description: "Consumes the harness to write specs", keyJourneys: ["Initialize project", "Run pipeline"] }
      ],
      businessRules: [
        { id: "BR-001", name: "Traceability Rule", description: "Every product feature shall map to at least one business rule.", ruleType: "Constraint" }
      ],
      constraints: {
        technical: ["Must run in Node.js environment", "ES Modules support"],
        business: ["No cloud backend dependencies initially"],
        regulatory: ["ISO/IEC/IEEE 29148 compliance"]
      },
      risks: [
        { id: "RISK-001", description: "Hallucinations from the model", probability: "Medium", impact: "High", mitigation: "Apply validation schema & quality check stages" }
      ]
    };
    await stateManager.set('context', fallbackContext, contextSchema);
    return { success: true, files: [] };
  }
}

export default requirementsElicitationHandler;
