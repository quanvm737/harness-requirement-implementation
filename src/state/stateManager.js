/**
 * State Manager — manages accumulated state across pipeline stages.
 * Updated to reflect research-based structure:
 * - BRD: 8 sections (added stakeholderRequirements per BABOK [R3])
 * - SAD: 6 sections (added deploymentView & architectureDecisions per ISO 42010 [R6], arc42 [R9])
 * - Pipeline: 7 stages (added quality-check per ISO 29148 [R1])
 * - All requirements have bidirectional traceability per Gotel & Finkelstein [R10]
 */

import { createLogger } from '../utils/logger.js';
import { validate } from '../utils/validator.js';
import fs from 'fs/promises';
import path from 'path';

const STAGES = [
  'init',
  'project-setup',
  'requirements-elicitation',   // renamed from context-interview [R2]
  'brd-generation',
  'prd-generation',
  'sad-generation',
  'quality-check',              // NEW [R1]
  'traceability-validation',
  'completed'
];

class StateManager {
  #state;
  #logger;
  #autoSavePath;

  constructor({ autoSavePath = null, logger = null } = {}) {
    this.#logger = logger || createLogger({ prefix: 'StateManager' });
    this.#autoSavePath = autoSavePath;
    this.#state = this.#createInitialState();
  }

  #createInitialState() {
    return {
      meta: {
        projectName: '',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        version: '1.0.0',
        currentStage: 'init',
        stageHistory: [],
        references: [
          'ISO/IEC/IEEE 29148:2018',
          'SWEBOK V4.0 (2024)',
          'BABOK Guide v3 (IIBA)',
          'ISO/IEC/IEEE 42010:2022',
          'arc42',
          'C4 Model'
        ]
      },
      projectOverview: null,
      members: [],
      context: null,

      // BRD — 8 sections [R1, R3, R5]
      brd: {
        visionObjectives: null,
        problemStatement: null,
        stakeholderRegister: null,
        scopeCapabilities: null,
        businessRules: null,               // +ruleType taxonomy [R5]
        constraintsAssumptions: null,
        risksIssues: null,
        stakeholderRequirements: null       // NEW [R3 BABOK]
      },

      // PRD — 4 sections [R1, R4, R5]
      prd: {
        productFeatures: null,             // +rationale, source, verificationMethod [R1]
        userStories: null,                 // +pre/post-conditions, exception flows [R5]
        uiuxRequirements: null,
        acceptanceCriteria: null
      },

      // SAD — 6 sections [R6, R7, R8, R9]
      sad: {
        systemOverview: null,              // C4 Context + Container [R8]
        componentDesign: null,             // C4 Component [R8], Module viewtype [R7]
        dataArchitecture: null,
        integrationApi: null,
        deploymentView: null,              // NEW [R7 Views&Beyond, R9 arc42 #7]
        architectureDecisions: null        // NEW [R6 ISO 42010, R9 arc42 #9]
      },

      // Quality & Traceability
      qualityReport: null,                 // NEW [R1 ISO 29148 — 9 criteria]
      traceability: null                   // Bidirectional [R10 Gotel & Finkelstein]
    };
  }

  getState() { return structuredClone(this.#state); }

  get(section) {
    const parts = section.split('.');
    let current = this.#state;
    for (const part of parts) {
      if (current === null || current === undefined) return undefined;
      current = current[part];
    }
    return current !== undefined ? structuredClone(current) : undefined;
  }

  async set(section, data, schema = null) {
    if (schema) {
      const result = validate(data, schema);
      if (!result.valid) {
        const errors = result.errors.map(e => `${e.path}: ${e.message}`).join('; ');
        this.#logger.error(`Validation failed for ${section}: ${errors}`);
        throw new Error(`State validation failed for "${section}": ${errors}`);
      }
    }

    const parts = section.split('.');
    let current = this.#state;
    for (let i = 0; i < parts.length - 1; i++) {
      if (current[parts[i]] === undefined || current[parts[i]] === null) current[parts[i]] = {};
      current = current[parts[i]];
    }
    current[parts[parts.length - 1]] = structuredClone(data);
    this.#state.meta.updatedAt = new Date().toISOString();
    this.#logger.debug(`State updated: ${section}`);
    if (this.#autoSavePath) await this.#autoSave();
  }

  async transitionTo(stage) {
    if (!STAGES.includes(stage))
      throw new Error(`Unknown stage: "${stage}". Valid: ${STAGES.join(', ')}`);
    const prev = this.#state.meta.currentStage;
    this.#state.meta.currentStage = stage;
    this.#state.meta.stageHistory.push({ from: prev, to: stage, timestamp: new Date().toISOString() });
    this.#state.meta.updatedAt = new Date().toISOString();
    this.#logger.info(`Stage transition: ${prev} → ${stage}`);
    if (this.#autoSavePath) await this.#autoSave();
  }

  getCurrentStage() { return this.#state.meta.currentStage; }

  has(section) {
    const value = this.get(section);
    if (value === null || value === undefined) return false;
    if (Array.isArray(value)) return value.length > 0;
    if (typeof value === 'object') return Object.keys(value).length > 0;
    return true;
  }

  toJSON() { return JSON.stringify(this.#state, null, 2); }

  async saveToFile(filePath) {
    const dir = path.dirname(filePath);
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(filePath, this.toJSON(), 'utf-8');
    this.#logger.info(`State saved to: ${filePath}`);
  }

  async loadFromFile(filePath) {
    try {
      const content = await fs.readFile(filePath, 'utf-8');
      this.#state = this.#mergeState(this.#createInitialState(), JSON.parse(content));
      this.#logger.info(`State loaded from: ${filePath}`);
    } catch (err) {
      this.#logger.error(`Failed to load state: ${err.message}`);
      throw err;
    }
  }

  loadFromObject(data) {
    this.#state = this.#mergeState(this.#createInitialState(), data);
    this.#logger.debug('State loaded from object');
  }

  #mergeState(target, source) {
    const result = { ...target };
    for (const key of Object.keys(source)) {
      if (source[key] !== null && typeof source[key] === 'object' && !Array.isArray(source[key])
          && typeof target[key] === 'object' && target[key] !== null && !Array.isArray(target[key])) {
        result[key] = this.#mergeState(target[key], source[key]);
      } else {
        result[key] = source[key];
      }
    }
    return result;
  }

  async #autoSave() {
    try { await this.saveToFile(this.#autoSavePath); }
    catch (err) { this.#logger.warn(`Auto-save failed: ${err.message}`); }
  }

  reset() { this.#state = this.#createInitialState(); this.#logger.info('State reset'); }
}

export function createStateManager(options = {}) { return new StateManager(options); }
export { STAGES };
export default StateManager;
