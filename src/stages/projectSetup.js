/**
 * Stage 1: Project Setup.
 * Handles Project Overview and Members/Organization initialization.
 */

import { validate } from '../../src/utils/validator.js';
import fs from 'fs/promises';

// Dynamic import of schemas
const projectSchema = JSON.parse(await fs.readFile(new URL('../templates/schemas/projectSchema.json', import.meta.url), 'utf-8'));
const membersSchema = JSON.parse(await fs.readFile(new URL('../templates/schemas/membersSchema.json', import.meta.url), 'utf-8'));

/**
 * Stage 1 Handler
 * @param {import('../state/stateManager.js').default} stateManager
 * @param {import('../pipeline/stageRunner.js').default} stageRunner
 * @param {import('../adapters/modelAdapter.js').ModelAdapter} adapter
 * @param {Object} options
 */
export async function projectSetupHandler(stateManager, stageRunner, adapter, options) {
  const logger = stateManager.get('meta.projectName') ? null : console;
  
  // If state already has projectOverview and members, skip eliciting
  if (stateManager.has('projectOverview') && stateManager.has('members')) {
    return { success: true, files: [] };
  }

  // Stdin/agent-to-agent protocol
  if (options.mode === 'stdin' || adapter.getModelInfo().name === 'external') {
    // Stdin mode expects calling agent to pass the initial project data
    adapter.send({
      status: 'need_input',
      stage: 'project-setup',
      message: 'Please provide projectOverview and members data',
      schemas: { projectOverview: projectSchema, members: membersSchema }
    });

    const response = await adapter.receive();
    if (response.action === 'next' || response.data) {
      const data = response.data || response;
      if (data.projectOverview) {
        await stateManager.set('projectOverview', data.projectOverview, projectSchema);
      }
      if (data.members) {
        await stateManager.set('members', data.members, membersSchema);
      }
      return { success: true, files: [] };
    } else {
      throw new Error('Invalid project-setup data received in stdin mode');
    }
  }

  // Fallback CLI input
  const fallbackProject = {
    name: options.projectName || 'MyProject',
    domain: 'General',
    type: 'new',
    description: 'Project initialized via RequirementTool CLI',
    startDate: new Date().toISOString().split('T')[0],
    targetDate: new Date(Date.now() + 90 * 24 * 3600 * 1000).toISOString().split('T')[0],
    status: 'Draft',
    version: '1.0.0'
  };

  const fallbackMembers = [
    {
      name: 'System Agent',
      role: 'Business Analyst',
      organization: 'AI Harness',
      email: 'agent@harness.local',
      responsibility: 'Requirements engineering and orchestration',
      raci: 'Accountable',
      approvalAuthority: true
    }
  ];

  await stateManager.set('projectOverview', fallbackProject, projectSchema);
  await stateManager.set('members', fallbackMembers, membersSchema);

  return { success: true, files: [] };
}

export default projectSetupHandler;
