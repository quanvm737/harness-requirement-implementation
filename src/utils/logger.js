/**
 * Structured Logger with levels and timestamps.
 * Supports: debug, info, warn, error, silent mode for stdin adapter.
 */

const LEVELS = {
  debug: { value: 0, label: 'DEBUG', color: '\x1b[36m' },
  info:  { value: 1, label: 'INFO',  color: '\x1b[32m' },
  warn:  { value: 2, label: 'WARN',  color: '\x1b[33m' },
  error: { value: 3, label: 'ERROR', color: '\x1b[31m' },
  silent: { value: 4, label: 'SILENT', color: '' }
};

const RESET = '\x1b[0m';
const DIM = '\x1b[2m';

class Logger {
  #level;
  #prefix;
  #silent;

  constructor({ level = 'info', prefix = '', silent = false } = {}) {
    this.#level = LEVELS[level] || LEVELS.info;
    this.#prefix = prefix;
    this.#silent = silent;
  }

  #shouldLog(level) {
    return !this.#silent && LEVELS[level].value >= this.#level.value;
  }

  #format(level, message, data) {
    const timestamp = new Date().toISOString();
    const lvl = LEVELS[level];
    const prefixStr = this.#prefix ? `[${this.#prefix}] ` : '';
    const header = `${DIM}${timestamp}${RESET} ${lvl.color}${lvl.label}${RESET} ${prefixStr}`;
    if (data !== undefined) {
      return `${header}${message}\n${JSON.stringify(data, null, 2)}`;
    }
    return `${header}${message}`;
  }

  debug(message, data) { if (this.#shouldLog('debug')) console.log(this.#format('debug', message, data)); }
  info(message, data)  { if (this.#shouldLog('info'))  console.log(this.#format('info', message, data)); }
  warn(message, data)  { if (this.#shouldLog('warn'))  console.warn(this.#format('warn', message, data)); }
  error(message, data) { if (this.#shouldLog('error')) console.error(this.#format('error', message, data)); }

  child(prefix) {
    const childPrefix = this.#prefix ? `${this.#prefix}:${prefix}` : prefix;
    return new Logger({
      level: Object.keys(LEVELS).find(k => LEVELS[k].value === this.#level.value),
      prefix: childPrefix,
      silent: this.#silent
    });
  }
}

export function createLogger(options = {}) {
  return new Logger(options);
}

export default Logger;
