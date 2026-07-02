/**
 * Pipeline Controller — orchestrates the 7-stage pipeline.
 * Updated per research: 7 stages including quality-check [R1] and
 * requirements-elicitation (renamed from context-interview) [R2].
 */

import { createStageRunner } from './stageRunner.js';
import { createStateManager } from '../state/stateManager.js';
import { createLogger } from '../utils/logger.js';
import fs from 'fs/promises';
import path from 'path';

class PipelineController {
  #adapter;
  #stateManager;
  #stageRunner;
  #logger;
  #options;
  #stages;

  constructor(options) {
    this.#options = { outputDir: './output', language: 'vi', only: null, contextFile: null, ...options };
    if (!options.adapter) throw new Error('PipelineController requires a model adapter');

    this.#adapter = options.adapter;
    this.#logger = createLogger({ prefix: 'Pipeline', ...(options.loggerOptions || {}) });

    const autoSavePath = path.join(this.#options.outputDir, `${this.#options.projectName}_state.json`);
    this.#stateManager = createStateManager({ autoSavePath, logger: this.#logger.child('State') });
    this.#stageRunner = createStageRunner({ logger: this.#logger.child('Runner') });
    this.#stages = new Map();
  }

  registerStage(stageKey, handler) {
    this.#stages.set(stageKey, handler);
    this.#logger.debug(`Registered stage: ${stageKey}`);
  }

  async run() {
    const startTime = Date.now();
    this.#logger.info(`=== Pipeline Start: ${this.#options.projectName} ===`);
    this.#logger.info(`Model: ${this.#adapter.getModelInfo().name}`);

    const outputFiles = [], errors = [];

    try {
      await fs.mkdir(this.#options.outputDir, { recursive: true });
      await this.#stateManager.set('meta.projectName', this.#options.projectName);

      if (this.#options.contextFile && this.#options.contextFile.endsWith('.json')) {
        this.#logger.info(`Loading context from: ${this.#options.contextFile}`);
        const ctx = JSON.parse(await fs.readFile(this.#options.contextFile, 'utf-8'));
        this.#stateManager.loadFromObject(ctx);
      }

      const stagesToRun = this.#determineStagesToRun();
      this.#logger.info(`Stages: ${stagesToRun.join(' → ')}`);

      for (const stageKey of stagesToRun) {
        const handler = this.#stages.get(stageKey);
        if (!handler) { this.#logger.warn(`No handler for: ${stageKey}, skipping`); continue; }

        await this.#stateManager.transitionTo(stageKey);
        const result = await handler(this.#stateManager, this.#stageRunner, this.#adapter, this.#options);

        if (result?.files) outputFiles.push(...result.files);
        if (result && !result.success) {
          errors.push({ stage: stageKey, error: result.error });
          this.#logger.warn(`Stage "${stageKey}" completed with errors`);
        }
      }

      await this.#stateManager.transitionTo('completed');
      const dataFile = path.join(this.#options.outputDir, `${this.#options.projectName}_data.json`);
      await this.#stateManager.saveToFile(dataFile);
      outputFiles.push(dataFile);

      const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
      this.#logger.info(`=== Pipeline Complete (${elapsed}s) — ${outputFiles.length} files ===`);
      return { success: errors.length === 0, outputFiles, errors };
    } catch (err) {
      this.#logger.error(`Pipeline fatal: ${err.message}`);
      return { success: false, outputFiles, errors: [...errors, { stage: this.#stateManager.getCurrentStage(), error: err.message }] };
    }
  }

  async runStage(stageKey) {
    const handler = this.#stages.get(stageKey);
    if (!handler) throw new Error(`No handler for: ${stageKey}`);
    await this.#stateManager.transitionTo(stageKey);
    return handler(this.#stateManager, this.#stageRunner, this.#adapter, this.#options);
  }

  #determineStagesToRun() {
    const all = [
      'project-setup',
      'requirements-elicitation',
      'brd-generation',
      'prd-generation',
      'sad-generation',
      'quality-check',
      'traceability-validation'
    ];

    let stages = [...all];

    if (this.#options.contextFile) {
      if (this.#options.contextFile.endsWith('.json')) {
        stages = stages.filter(s => s !== 'requirements-elicitation');
        // Also skip project-setup if context has project info
        if (this.#stateManager.has('projectOverview')) {
          stages = stages.filter(s => s !== 'project-setup');
        }
      }
    }

    if (this.#options.only?.length > 0) {
      const onlySet = new Set(this.#options.only.map(s => `${s}-generation`));
      stages = stages.filter(s => {
        if (!s.endsWith('-generation') && s !== 'traceability-validation' && s !== 'quality-check') return true;
        if (s === 'quality-check' || s === 'traceability-validation') return true;
        return onlySet.has(s);
      });
    }

    return stages;
  }

  getStateManager() { return this.#stateManager; }
  getOptions() { return { ...this.#options }; }
}

export function createPipelineController(options) { return new PipelineController(options); }
export default PipelineController;
