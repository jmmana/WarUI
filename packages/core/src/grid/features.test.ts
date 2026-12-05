// @vitest-environment node
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { expect, it, vi } from 'vitest';
import { createGrid } from './create-grid.js';
import { defineFeature } from './features.js';
import { editingFeature } from './feature-editing.js';

interface Row {
  id: string;
  n: number;
}
const rows: Row[] = [
  { id: 'a', n: 1 },
  { id: 'b', n: 2 },
];
const base = {
  batching: 'sync' as const,
  rows,
  columns: [{ id: 'n', field: 'n' as const }],
  getRowId: (row: Row) => row.id,
};

it('a type fixture rejects editing calls on a grid without the registration', () => {
  const plain = createGrid<Row>(base);
  // @ts-expect-error editing is not registered on this grid
  expect(plain.startEditing).toBeUndefined();
  const edited = createGrid<Row, [ReturnType<typeof editingFeature>]>({
    ...base,
    features: [editingFeature({ columns: [{ id: 'n', editable: true }] })],
  });
  expect(typeof edited.startEditing).toBe('function');
});

it('registering editing exposes typed methods and enables the demonstrated edit', () => {
  const onChange = vi.fn();
  const api = createGrid({
    ...base,
    features: [
      editingFeature({
        columns: [{ id: 'n', editable: true }],
        onCellValueChanged: onChange,
      }),
    ],
  });
  expect(api.startEditing('a', 'n')).toBe(true);
  api.setEditorValue('10');
  expect(api.stopEditing()).toBe(true);
  expect(onChange).toHaveBeenCalledWith(
    expect.objectContaining({ rowId: 'a', newValue: 10 }),
  );
  expect(api.isEditing()).toBe(false);
});

it('duplicate feature ids and missing dependencies are rejected with nothing installed', () => {
  const a = defineFeature({ id: 'a', install: () => ({ hello: () => 1 }) });
  expect(() => createGrid({ ...base, features: [a, a] })).toThrow(
    /duplicate feature id/,
  );
  const needy = defineFeature({
    id: 'needy',
    requires: ['a'],
    install: () => ({ needy: () => 2 }),
  });
  expect(() => createGrid({ ...base, features: [needy] })).toThrow(
    /requires missing feature/,
  );
});

it('installs in dependency order regardless of the given order', () => {
  const order: string[] = [];
  const a = defineFeature({
    id: 'a',
    install: () => (order.push('a'), { fa: () => 1 }),
  });
  const b = defineFeature({
    id: 'b',
    requires: ['a'],
    install: () => (order.push('b'), { fb: () => 2 }),
  });
  const api = createGrid({ ...base, features: [b, a] });
  expect(order).toEqual(['a', 'b']);
  expect(api.fa() + api.fb()).toBe(3);
});

it('rejects cycles and methods that would overwrite core methods', () => {
  const x = defineFeature({ id: 'x', requires: ['y'], install: () => ({}) });
  const y = defineFeature({ id: 'y', requires: ['x'], install: () => ({}) });
  expect(() => createGrid({ ...base, features: [x, y] })).toThrow(/cycle/);
  const bad = defineFeature({ id: 'bad', install: () => ({ setSort: 1 }) });
  expect(() => createGrid({ ...base, features: [bad] })).toThrow(
    /overwrite "setSort"/,
  );
});

it('registers features dynamically and disposes them with the grid', () => {
  const dispose = vi.fn();
  const api = createGrid<Row>(base);
  const added = api.registerFeature(
    defineFeature({
      id: 'dyn',
      install: () => ({ ping: () => 'pong' }),
      dispose,
    }),
  );
  expect(added.ping()).toBe('pong');
  expect((api as unknown as { ping(): string }).ping()).toBe('pong');
  expect(() =>
    api.registerFeature(defineFeature({ id: 'dyn', install: () => ({}) })),
  ).toThrow(/duplicate/);
  api.dispose();
  expect(dispose).toHaveBeenCalledTimes(1);
});

it('defineFeature validates its input', () => {
  expect(() => defineFeature({ id: '', install: () => ({}) })).toThrow();
  expect(() =>
    defineFeature({ id: 'x', install: 5 as unknown as () => object }),
  ).toThrow();
});

it('the core entry modules never import the editing module (tree-shakable registration)', () => {
  const dir = new URL('./', import.meta.url);
  const seen = new Set<string>();
  const walk = (file: string) => {
    if (seen.has(file)) return;
    seen.add(file);
    const path = fileURLToPath(new URL(file.replace(/\.js$/, '.ts'), dir));
    if (!existsSync(path)) return;
    const source = readFileSync(path, 'utf8');
    for (const match of source.matchAll(
      /^(?:import|export)\s(?!type\s)[^;]*?from\s+'(\.\/[^']+)'/gms,
    ))
      walk(match[1] as string);
  };
  walk('./create-grid.js');
  walk('./features.js');
  expect(seen.has('./cell-editing.js')).toBe(false);
  expect(seen.has('./feature-editing.js')).toBe(false);
  expect(seen.size).toBeGreaterThan(5);
});
