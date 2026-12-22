import { describe, expect, test } from 'vitest';
import { getOwnKey, getPath, isEqual, parseKeys, setPath } from './object-path.js';
import { createFormCopy, isSameFormData } from '../components/form/form-data.js';
import { getFormPathValue, setFormPathValue } from '../components/form/form-path.js';

describe('object paths', () => {
  test('refuse prototype keys everywhere', () => {
    for (const key of ['__proto__', 'constructor', 'prototype']) {
      expect(parseKeys(['a', key])).toBeUndefined();
      expect(setFormPathValue({}, `${key}.polluted`, 1)).toBe(false);
      setPath({}, [key, 'polluted'], 1, true);
    }
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();
    const copy = createFormCopy(JSON.parse('{"__proto__":{"a":1},"b":2}') as object);
    expect(Object.keys(copy)).toEqual(['b']);
  });

  test('war-form reads and writes only own keys, creating arrays', () => {
    const data: Record<string, unknown> = {};
    expect(setFormPathValue(data, 'items[0].price', 2)).toBe(true);
    expect(Array.isArray(data.items)).toBe(true);
    expect(getFormPathValue(data, 'items[0].price')).toBe(2);
    expect(getFormPathValue(data, 'toString')).toBeUndefined();
    expect(getPath(Object.create({ a: 1 }), ['a'], getOwnKey)).toBeUndefined();
  });

  test('copy and compare handle circular values', () => {
    const source: Record<string, unknown> = { a: 1 };
    source.self = source;
    const copy = createFormCopy(source);
    expect(copy).not.toBe(source);
    expect(copy.self).toBe(copy);
    expect(isEqual(source, copy)).toBe(true);
    expect(isSameFormData({ a: '' }, { b: null })).toBe(true);
    expect(isEqual({ a: '' }, { a: null })).toBe(false);
  });
});
