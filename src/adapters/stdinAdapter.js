/**
 * Stdin Adapter — PRIMARY adapter for agent-to-agent communication.
 * Protocol: JSON lines over stdin/stderr.
 * - Harness writes requests to stderr (so stdout is clean for pipe)
 * - External process sends responses on stdin
 */

import { ModelAdapter } from './modelAdapter.js';
import { createLogger } from '../utils/logger.js';
import readline from 'readline';

class StdinAdapter extends ModelAdapter {
  #logger;
  #rl;
  #requestId;

  constructor({ logger = null } = {}) {
    super();
    this.#logger = logger || createLogger({ prefix: 'StdinAdapter', silent: true });
    this.#requestId = 0;
    this.#rl = null;
  }

  init() {
    if (!this.#rl) {
      this.#rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: false });
    }
  }

  async sendMessages(messages, options = {}) {
    this.init();
    const requestId = ++this.#requestId;
    const request = { type: 'prompt', id: requestId, messages, options };

    return new Promise((resolve) => {
      process.stderr.write(JSON.stringify(request) + '\n');

      const timeout = setTimeout(() => {
        this.#rl.removeListener('line', onLine);
        resolve({ success: false, content: '', metadata: null, error: 'Response timeout (300s)' });
      }, options.timeout || 300000);

      const onLine = (line) => {
        const trimmed = line.trim();
        if (!trimmed) return;
        try {
          const response = JSON.parse(trimmed);
          if (response.id !== undefined && response.id !== requestId) return;
          this.#rl.removeListener('line', onLine);
          clearTimeout(timeout);
          if (response.type === 'error') {
            resolve({ success: false, content: '', metadata: null, error: response.error || 'Unknown error' });
          } else {
            resolve({ success: true, content: response.content || '', metadata: response.metadata || null, error: null });
          }
        } catch {
          this.#rl.removeListener('line', onLine);
          clearTimeout(timeout);
          resolve({ success: true, content: line, metadata: null, error: null });
        }
      };

      this.#rl.on('line', onLine);
    });
  }

  send(data) { process.stderr.write(JSON.stringify(data) + '\n'); }

  async receive() {
    this.init();
    return new Promise((resolve) => {
      const onLine = (line) => {
        const trimmed = line.trim();
        if (!trimmed) return;
        this.#rl.removeListener('line', onLine);
        try { resolve(JSON.parse(trimmed)); }
        catch { resolve({ type: 'raw', content: trimmed }); }
      };
      this.#rl.on('line', onLine);
    });
  }

  getModelInfo() { return { name: 'external', provider: 'stdin', adapter: 'StdinAdapter' }; }

  close() { if (this.#rl) { this.#rl.close(); this.#rl = null; } }
}

export function createStdinAdapter(options = {}) { return new StdinAdapter(options); }
export default StdinAdapter;
