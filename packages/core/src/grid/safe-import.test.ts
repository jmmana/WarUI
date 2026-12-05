import { expect, it, vi } from 'vitest';
import { createGrid } from './create-grid.js';
import {
  isDangerousGridKey,
  sanitizeGridImport,
  sanitizeGridTransaction,
} from './safe-import.js';

const polluted = () =>
  ({}).hasOwnProperty.call(Object.prototype, 'polluted') || 'polluted' in {};
const feeds = [
  '[{"id":"1","__proto__":{"polluted":true}}]',
  '[{"id":"1","constructor":{"prototype":{"polluted":true}}}]',
  '[{"id":"1","a":{"__proto__":{"polluted":true}}}]',
];

it('rejects dangerous keys by default, atomically, with a reason code', () => {
  for (const feed of feeds) {
    const onImportRejected = vi.fn();
    const result = sanitizeGridImport(feed, { onImportRejected });
    expect(result).toMatchObject({ ok: false, code: 'dangerous-key' });
    expect(onImportRejected).toHaveBeenCalledOnce();
    expect(polluted()).toBe(false);
  }
});

it('renames dangerous keys with a safe prefix and never pollutes', () => {
  const result = sanitizeGridImport(feeds[0]!, { dangerousKeys: 'rename' });
  expect(result.ok && result.rows[0]).toEqual({
    id: '1',
    safe___proto__: { polluted: true },
  });
  expect(result.ok && result.renamed).toEqual([
    { from: '__proto__', to: 'safe___proto__' },
  ]);
  expect(Object.getPrototypeOf(result.ok && result.rows[0])).toBe(
    Object.prototype,
  );
  expect(polluted()).toBe(false);
  const nested = sanitizeGridImport(feeds[2]!, { dangerousKeys: 'rename' });
  expect(nested.ok && (nested.rows[0] as { a: object }).a).toEqual({
    safe___proto__: { polluted: true },
  });
  expect(polluted()).toBe(false);
});

it('detects look-alike and hidden spellings', () => {
  expect(isDangerousGridKey('__proto__')).toBe(true);
  expect(isDangerousGridKey('＿＿proto＿＿')).toBe(true);
  expect(isDangerousGridKey('__pro​to__')).toBe(true);
  expect(isDangerousGridKey('con­structor')).toBe(true);
  expect(isDangerousGridKey('protos')).toBe(false);
  expect(sanitizeGridImport([{ '__pro​to__': 1 }])).toMatchObject({
    ok: false,
    code: 'dangerous-key',
  });
});

it('enforces rows, bytes, shape and JSON limits', () => {
  expect(sanitizeGridImport([{}, {}, {}], { maxRows: 2 })).toMatchObject({
    ok: false,
    code: 'too-many-rows',
  });
  expect(
    sanitizeGridImport('[{"a":"' + 'x'.repeat(100) + '"}]', { maxBytes: 50 }),
  ).toMatchObject({ ok: false, code: 'too-large' });
  expect(
    sanitizeGridImport([{ a: 'x'.repeat(100) }], { maxBytes: 50 }),
  ).toMatchObject({ ok: false, code: 'too-large' });
  expect(sanitizeGridImport('{')).toMatchObject({
    ok: false,
    code: 'invalid-json',
  });
  expect(sanitizeGridImport('{"a":1}')).toMatchObject({
    ok: false,
    code: 'not-array',
  });
  expect(sanitizeGridImport([1])).toMatchObject({
    ok: false,
    code: 'not-object',
  });
  expect(sanitizeGridImport([{ a: 1 }]).ok).toBe(true);
});

it('rejects deep nesting without overflowing the stack, and cycles', () => {
  let deep: Record<string, unknown> = {};
  const root = deep;
  for (let i = 0; i < 200_000; i++) {
    const next: Record<string, unknown> = {};
    deep.n = next;
    deep = next;
  }
  expect(sanitizeGridImport([root], { maxDepth: 8 })).toMatchObject({
    ok: false,
    code: 'too-deep',
  });
  const loop: Record<string, unknown> = {};
  loop.self = loop;
  expect(sanitizeGridImport([loop])).toMatchObject({
    ok: false,
    code: 'circular',
  });
  expect(sanitizeGridImport([{ a: { b: { c: 1 } } }], { maxDepth: 2 }).ok).toBe(
    true,
  );
});

it('keeps dates and arrays intact', () => {
  const d = new Date(0);
  const result = sanitizeGridImport([{ when: d, tags: ['a', 'b'] }]);
  expect(result.ok && result.rows[0]).toEqual({ when: d, tags: ['a', 'b'] });
});

it('sanitizes transactions and the grid stays clean with colliding row ids', () => {
  const bad = sanitizeGridTransaction({
    add: JSON.parse('[{"id":"1","__proto__":{"polluted":true}}]') as {
      id: string;
    }[],
  });
  expect(bad).toMatchObject({ ok: false, code: 'dangerous-key' });
  const good = sanitizeGridTransaction({
    add: [{ id: '__proto__' }, { id: 'constructor' }],
    remove: ['x'],
  });
  expect(good.ok).toBe(true);
  const grid = createGrid<{ id: string }>({
    rows: [],
    getRowId: (r) => r.id,
    columns: [{ id: 'id', field: 'id' }],
  });
  grid.setRows([
    { id: '__proto__' },
    { id: 'constructor' },
    { id: 'prototype' },
  ]);
  grid.flush();
  expect(grid.getRowCount()).toBe(3);
  expect(grid.getRowById('__proto__')).toBeDefined();
  expect(polluted()).toBe(false);
});
