import { validate } from './validator.js';
import assert from 'assert';
import { test } from 'node:test';

test('Validator Utility - Basic validation tests', () => {
  const schema = {
    type: 'object',
    required: ['name', 'age'],
    properties: {
      name: { type: 'string', minLength: 1 },
      age: { type: 'number', minimum: 0 }
    }
  };

  const validData = { name: 'Alice', age: 30 };
  const invalidData = { name: '', age: -5 };

  const result1 = validate(validData, schema);
  assert.strictEqual(result1.valid, true);

  const result2 = validate(invalidData, schema);
  assert.strictEqual(result2.valid, false);
  assert.strictEqual(result2.errors.length, 2);
});
