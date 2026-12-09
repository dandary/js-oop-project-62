import Schema from '../src/Schema.js';
import Validator from '../index.js';

describe('base Schema', () => {
  test('accepts any value when no rules are set', () => {
    const schema = new Schema();
    [undefined, null, 0, '', 'str', [], {}, () => {}].forEach((value) => {
      expect(schema.isValid(value)).toBe(true);
    });
  });

  test('required() rejects only undefined and null', () => {
    const schema = new Schema().required();
    expect(schema.isValid(undefined)).toBe(false);
    expect(schema.isValid(null)).toBe(false);
    expect(schema.isValid(0)).toBe(true);
    expect(schema.isValid('')).toBe(true);
  });
});

describe('custom validators', () => {
  test('unknown validator name throws instead of silently skipping the check', () => {
    const v = new Validator();
    v.addValidator('string', 'startWith', (value, start) => value.startsWith(start));

    expect(() => v.string().test('startsWith', 'H')).toThrow('Unknown validator "startsWith"');
  });

  test('inherited Object properties are not treated as validators', () => {
    const v = new Validator();
    expect(() => v.string().test('toString')).toThrow('Unknown validator');
    v.addValidator('constructor', 'any', () => true);
    expect(Object.hasOwn(v.moreValidationFuncs, 'constructor')).toBe(false);
  });

  test('addValidator can be chained', () => {
    const v = new Validator();
    const result = v
      .addValidator('number', 'even', (n) => n % 2 === 0)
      .addValidator('number', 'odd', (n) => n % 2 !== 0);

    expect(result).toBe(v);
    expect(v.number().test('even').isValid(4)).toBe(true);
    expect(v.number().test('odd').isValid(4)).toBe(false);
  });

  test('custom validator runs after the type check', () => {
    const v = new Validator();
    const calls = [];
    v.addValidator('string', 'spy', (value) => {
      calls.push(value);
      return true;
    });

    expect(v.string().test('spy').isValid(42)).toBe(false);
    expect(calls).toEqual([]);
  });
});

test('string minLength() without argument allows any length', () => {
  const schema = new Validator().string().minLength();
  expect(schema.isValid('')).toBe(true);
  expect(schema.isValid('abc')).toBe(true);
});

describe('schemas are independent', () => {
  test('rules of one schema do not leak into another from the same validator', () => {
    const v = new Validator();
    const required = v.string().required();
    const optional = v.string();

    expect(required.isValid('')).toBe(false);
    expect(optional.isValid('')).toBe(true);
  });

  test('validators added later are not visible to already created schemas', () => {
    const v = new Validator();
    const early = v.string();
    v.addValidator('string', 'nonBlank', (s) => s.trim() !== '');

    expect(() => early.test('nonBlank')).toThrow();
    expect(v.string().test('nonBlank').isValid(' ')).toBe(false);
  });
});

describe('nested shapes', () => {
  const v = new Validator();
  const schema = v.object().shape({
    user: v.object().required().shape({
      name: v.string().required(),
      tags: v.array().sizeof(2),
    }),
  });

  test.each([
    [{ user: { name: 'Ann' } }, true],
    [{ user: { name: 'Ann', tags: ['a', 'b'] } }, true],
    [{ user: { name: 'Ann', tags: ['a'] } }, false],
    [{ user: { name: '' } }, false],
    [{ user: null }, false],
    [{}, false],
    [{ user: [] }, false],
  ])('%j → %s', (value, expected) => {
    expect(schema.isValid(value)).toBe(expected);
  });

  test('shape ignores non-schema values in the description', () => {
    const s = v.object().shape({ name: v.string().required(), note: 'not a schema' });
    expect(s.isValid({ name: 'x' })).toBe(true);
  });

  test('invalid shape argument is ignored', () => {
    expect(v.object().shape(null).isValid({ any: 1 })).toBe(true);
    expect(v.object().shape([v.string()]).isValid({ any: 1 })).toBe(true);
  });
});
