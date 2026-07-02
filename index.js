#!/usr/bin/env node

/**
 * Requirement Tool CLI Entry Point.
 * Orchestrates the full pipeline based on command line options.
 */

import { createPipelineController } from './src/pipeline/pipelineController.js';
import { createStdinAdapter } from './src/adapters/stdinAdapter.js';
import { projectSetupHandler } from './src/stages/projectSetup.js';
import { requirementsElicitationHandler } from './src/stages/requirementsElicitation.js';
import { brdGenerationHandler } from './src/stages/brdGeneration.js';
import { prdGenerationHandler } from './src/stages/prdGeneration.js';
import { sadGenerationHandler } from './src/stages/sadGeneration.js';
import { qualityCheckHandler } from './src/stages/qualityCheck.js';
import { traceabilityValidationHandler } from './src/stages/traceabilityValidation.js';

import { createGeminiAdapter } from './src/adapters/geminiAdapter.js';
import path from 'path';

function parseArgs() {
  const args = process.argv.slice(2);
  const options = {
    projectName: '',
    mode: 'stdin', // default mode
    outputDir: './output',
    language: 'vi',
    only: null,
    contextFile: null
  };

  // Check for positional argument (e.g., npx vm path/to/project.md)
  if (args[0] && !args[0].startsWith('--')) {
    options.contextFile = args[0];
    options.mode = 'batch'; // switch to batch mode automatically
  }

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === '--project' && args[i + 1]) {
      options.projectName = args[++i];
    } else if (arg === '--mode' && args[i + 1]) {
      options.mode = args[++i];
    } else if (arg === '--output' && args[i + 1]) {
      options.outputDir = args[++i];
    } else if (arg === '--lang' && args[i + 1]) {
      options.language = args[++i];
    } else if (arg === '--context' && args[i + 1]) {
      options.contextFile = args[++i];
      if (options.mode === 'stdin') options.mode = 'batch'; // auto batch if context provided
    } else if (arg === '--only' && args[i + 1]) {
      options.only = args[++i].split(',');
    }
  }

  // Derive project name from context file if not specified
  if (!options.projectName && options.contextFile) {
    const base = path.basename(options.contextFile, path.extname(options.contextFile));
    // Capitalize first letter of words
    options.projectName = base
      .split(/[-_]/)
      .map(w => w.charAt(0).toUpperCase() + w.slice(1))
      .join('');
  }

  if (!options.projectName) {
    options.projectName = 'MyProject';
  }

  return options;
}

async function main() {
  const options = parseArgs();

  // Load Adapter based on config
  let adapter;
  if (process.env.GEMINI_API_KEY) {
    adapter = createGeminiAdapter();
  } else {
    adapter = createStdinAdapter();
    if (options.mode === 'batch') {
      console.warn('\x1b[33m%s\x1b[0m', 'Warning: GEMINI_API_KEY not set. Falling back to stdin mode to receive LLM inputs.');
      options.mode = 'stdin';
    }
  }

  const controller = createPipelineController({
    projectName: options.projectName,
    outputDir: options.outputDir,
    language: options.language,
    only: options.only,
    contextFile: options.contextFile,
    adapter: adapter,
    loggerOptions: {
      silent: options.mode === 'stdin'
    }
  });

  // Register pipeline stage handlers
  controller.registerStage('project-setup', projectSetupHandler);
  controller.registerStage('requirements-elicitation', requirementsElicitationHandler);
  controller.registerStage('brd-generation', brdGenerationHandler);
  controller.registerStage('prd-generation', prdGenerationHandler);
  controller.registerStage('sad-generation', sadGenerationHandler);
  controller.registerStage('quality-check', qualityCheckHandler);
  controller.registerStage('traceability-validation', traceabilityValidationHandler);

  try {
    const result = await controller.run();
    
    if (options.mode === 'stdin') {
      adapter.send({
        status: result.success ? 'ok' : 'error',
        progress: { current: 7, total: 7 },
        output: {
          files: result.outputFiles
        },
        errors: result.errors
      });
    } else {
      console.log('\n--- Execution Finished ---');
      console.log(`Success: ${result.success}`);
      console.log('Generated Files:');
      result.outputFiles.forEach(f => console.log(`  - ${f}`));
    }
    
    process.exit(result.success ? 0 : 1);
  } catch (err) {
    if (options.mode === 'stdin') {
      adapter.send({
        status: 'error',
        error: err.message
      });
    } else {
      console.error(`Execution failed: ${err.message}`);
    }
    process.exit(1);
  } finally {
    adapter.close();
  }
}

main();
