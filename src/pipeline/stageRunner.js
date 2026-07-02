/**
 * Stage Runner — executes a single pipeline stage.
 * Handles: prompt building, model invocation, response parsing, state update.
 */

import { extractJSON, extractMarkdown } from '../utils/parser.js';
import { createLogger } from '../utils/logger.js';
import { validate } from '../utils/validator.js';

class StageRunner {
  #logger;

  constructor({ logger = null } = {}) {
    this.#logger = logger || createLogger({ prefix: 'StageRunner' });
  }

  async execute(stageDef, stateManager, adapter, input = {}) {
    const log = this.#logger.child(stageDef.name);
    log.info(`Starting stage: ${stageDef.displayName}`);

    // Check required state
    if (stageDef.requiredState) {
      for (const p of stageDef.requiredState) {
        if (!stateManager.has(p)) {
          const error = `Required state "${p}" is missing for stage "${stageDef.name}".`;
          log.error(error);
          return { success: false, data: null, error };
        }
      }
    }

    const maxRetries = stageDef.maxRetries ?? 2;
    let lastError = null;

    for (let attempt = 1; attempt <= maxRetries + 1; attempt++) {
      try {
        log.debug(`Attempt ${attempt}/${maxRetries + 1}`);
        const state = stateManager.getState();
        const systemPrompt = stageDef.buildSystemPrompt(state);
        const userPrompt = stageDef.buildUserPrompt(state, input);

        const response = await adapter.sendPrompt(systemPrompt, userPrompt);
        if (!response.success) { lastError = response.error; log.warn(`Model error: ${lastError}`); continue; }

        let processedData = stageDef.processResponse
          ? stageDef.processResponse(response.content, state)
          : this.#defaultProcess(response.content, stageDef.outputType);

        if (processedData === null || processedData === undefined) {
          lastError = 'Failed to process model response'; log.warn(lastError); continue;
        }

        if (stageDef.outputSchema && stageDef.outputType !== 'markdown') {
          const vr = validate(processedData, stageDef.outputSchema);
          if (!vr.valid) {
            lastError = `Validation: ${vr.errors.map(e => `${e.path}: ${e.message}`).join('; ')}`;
            log.warn(lastError);
            if (attempt <= maxRetries) continue;
          }
        }

        await stateManager.set(stageDef.stateKey, processedData);
        if (stageDef.onComplete) await stageDef.onComplete(stateManager, processedData);
        log.info(`Stage completed: ${stageDef.displayName}`);
        return { success: true, data: processedData, error: null };
      } catch (err) {
        lastError = err.message;
        log.error(`Stage error (attempt ${attempt}): ${err.message}`);
      }
    }

    log.error(`Stage failed: ${stageDef.displayName}`);
    return { success: false, data: null, error: lastError };
  }

  #defaultProcess(content, outputType) {
    switch (outputType) {
      case 'json': { const r = extractJSON(content); return r.success ? r.data : null; }
      case 'markdown': return extractMarkdown(content);
      case 'both': {
        const jr = extractJSON(content);
        return { structured: jr.success ? jr.data : null, markdown: extractMarkdown(content) };
      }
      default: return content;
    }
  }

  async executeSequence(subStages, stateManager, adapter, input = {}) {
    const results = [], errors = [];
    for (let i = 0; i < subStages.length; i++) {
      this.#logger.info(`Sub-stage ${i + 1}/${subStages.length}: ${subStages[i].displayName}`);
      const result = await this.execute(subStages[i], stateManager, adapter, input);
      results.push(result);
      if (!result.success) errors.push({ stage: subStages[i].name, error: result.error });
    }
    return { success: errors.length === 0, results, errors };
  }
}

export function createStageRunner(options = {}) { return new StageRunner(options); }
export default StageRunner;
