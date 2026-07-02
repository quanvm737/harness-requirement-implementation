/**
 * Lightweight JSON Schema Validator (subset of Draft-07).
 * Supports: type, required, properties, items, enum, minLength, maxLength,
 *           minimum, maximum, pattern, additionalProperties, oneOf, anyOf
 */

class ValidationError extends Error {
  constructor(message, errors = []) {
    super(message);
    this.name = 'ValidationError';
    this.errors = errors;
  }
}

export function validate(data, schema, path = '$') {
  const errors = [];
  if (!schema || typeof schema !== 'object') return { valid: true, errors: [] };

  // Type check
  if (schema.type) {
    const actualType = getType(data);
    const allowedTypes = Array.isArray(schema.type) ? schema.type : [schema.type];
    if (!allowedTypes.includes(actualType)) {
      errors.push({ path, message: `Expected type "${allowedTypes.join(' | ')}" but got "${actualType}"` });
      return { valid: false, errors };
    }
  }

  // Enum
  if (schema.enum && !schema.enum.includes(data)) {
    errors.push({ path, message: `Value must be one of: ${schema.enum.join(', ')}` });
  }

  // String validations
  if (typeof data === 'string') {
    if (schema.minLength !== undefined && data.length < schema.minLength)
      errors.push({ path, message: `String length must be >= ${schema.minLength}` });
    if (schema.maxLength !== undefined && data.length > schema.maxLength)
      errors.push({ path, message: `String length must be <= ${schema.maxLength}` });
    if (schema.pattern && !new RegExp(schema.pattern).test(data))
      errors.push({ path, message: `String must match pattern: ${schema.pattern}` });
  }

  // Number validations
  if (typeof data === 'number') {
    if (schema.minimum !== undefined && data < schema.minimum)
      errors.push({ path, message: `Value must be >= ${schema.minimum}` });
    if (schema.maximum !== undefined && data > schema.maximum)
      errors.push({ path, message: `Value must be <= ${schema.maximum}` });
  }

  // Object validations
  if (typeof data === 'object' && data !== null && !Array.isArray(data)) {
    if (schema.required) {
      for (const key of schema.required) {
        if (data[key] === undefined || data[key] === null)
          errors.push({ path: `${path}.${key}`, message: `Required property "${key}" is missing` });
      }
    }
    if (schema.properties) {
      for (const [key, propSchema] of Object.entries(schema.properties)) {
        if (data[key] !== undefined) {
          const result = validate(data[key], propSchema, `${path}.${key}`);
          errors.push(...result.errors);
        }
      }
    }
    if (schema.additionalProperties === false && schema.properties) {
      const allowed = new Set(Object.keys(schema.properties));
      for (const key of Object.keys(data)) {
        if (!allowed.has(key))
          errors.push({ path: `${path}.${key}`, message: `Additional property "${key}" is not allowed` });
      }
    }
  }

  // Array validations
  if (Array.isArray(data)) {
    if (schema.minItems !== undefined && data.length < schema.minItems)
      errors.push({ path, message: `Array must have >= ${schema.minItems} items` });
    if (schema.maxItems !== undefined && data.length > schema.maxItems)
      errors.push({ path, message: `Array must have <= ${schema.maxItems} items` });
    if (schema.items) {
      data.forEach((item, i) => {
        const result = validate(item, schema.items, `${path}[${i}]`);
        errors.push(...result.errors);
      });
    }
  }

  // oneOf / anyOf
  if (schema.oneOf) {
    const matches = schema.oneOf.filter(sub => validate(data, sub, path).valid);
    if (matches.length !== 1)
      errors.push({ path, message: `Must match exactly one of ${schema.oneOf.length} schemas` });
  }
  if (schema.anyOf) {
    const matches = schema.anyOf.filter(sub => validate(data, sub, path).valid);
    if (matches.length === 0)
      errors.push({ path, message: `Must match at least one of ${schema.anyOf.length} schemas` });
  }

  return { valid: errors.length === 0, errors };
}

function getType(value) {
  if (value === null) return 'null';
  if (Array.isArray(value)) return 'array';
  return typeof value;
}

export function assertValid(data, schema, context = '') {
  const result = validate(data, schema);
  if (!result.valid) {
    const prefix = context ? `[${context}] ` : '';
    const details = result.errors.map(e => `  ${e.path}: ${e.message}`).join('\n');
    throw new ValidationError(
      `${prefix}Validation failed with ${result.errors.length} error(s):\n${details}`,
      result.errors
    );
  }
}

export { ValidationError };
export default { validate, assertValid, ValidationError };
