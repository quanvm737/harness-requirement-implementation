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

function parseArgs() {
  const args = process.argv.slice(2);
  const options = {
    projectName: 'MyProject',
    mode: 'stdin', // default mode for agent-to-agent communication
    outputDir: './output',
    language: 'vi',
    only: null,
    contextFile: null
  };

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
    } else if (arg === '--only' && args[i + 1]) {
      options.only = args[++i].split(',');
    }
  }

  return options;
}

async function main() {
  const options = parseArgs();

  // Primary Stdin Adapter for agent control
  const adapter = createStdinAdapter();

  const controller = createPipelineController({
    projectName: options.projectName,
    outputDir: options.outputDir,
    language: options.language,
    only: options.only,
    contextFile: options.contextFile,
    adapter: adapter,
    loggerOptions: {
      silent: options.mode === 'stdin' // silence console logging in stdin/stdout protocol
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
