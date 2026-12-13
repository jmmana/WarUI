/* eslint-disable @typescript-eslint/no-floating-promises, @typescript-eslint/no-unnecessary-type-assertion, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/require-await, @typescript-eslint/no-unsafe-return, @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-assignment */
import { afterEach, expect, test, vi } from 'vitest';
import { treeDelay, treeMake as make, treeRow } from './tree-grid-test-kit.js';
import { createTreeGrid } from './tree-core-factory.js';
import type { WarTreeGrid } from './war-tree-grid.js';

type G = WarTreeGrid;
afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

const org = () => [
  {
    id: 'a',
    name: 'Alpha',
    code: 'A',
    children: [
      {
        id: 'a1',
        name: 'Alpine',
        code: 'A1',
        children: [{ id: 'a1x', name: 'Deep', code: 'X' }],
      },
      { id: 'a2', name: 'Apex', code: 'A2' },
    ],
  },
  {
    id: 'b',
    name: 'Beta',
    code: 'B',
    children: [{ id: 'b1', name: 'Bravo', code: 'B1' }],
  },
  { id: 'c', name: 'Gamma', code: 'C' },
];
const cols = [{ field: 'name' }, { field: 'code' }];
const grid = async (p: Record<string, unknown> = {}, d: unknown = org()) =>
  make({ columns: cols, ...p }, d);
const settle = async (el: G) => {
  await el.updateComplete;
  await el.updateComplete;
  await treeDelay(0);
};
const exp = (el: G) => [...el.getExpansionState().expanded].sort();
void [grid, settle, exp, treeRow];

test('TREE-A14-F01 createTreeGrid mounts without a framework, emits ready, preserves expansion and destroys cleanly', async () => {
  const host = document.body.appendChild(document.createElement('div'));
  const events: string[] = [];
  const h = createTreeGrid(host, {
    data: org(),
    columns: cols,
    defaultExpandDepth: 0,
  });
  h.on('ready', () => events.push('ready'));
  h.on('destroy', () => events.push('destroy'));
  expect(h.mounted).toBe(true);
  expect(h.getApi()).toBeDefined();
  await h.element!.updateComplete;
  await treeDelay(0);
  expect(events).toEqual(['ready']);
  h.element!.expandRow('a');
  await h.element!.updateComplete;
  h.setOptions({ columns: [{ field: 'name' }] });
  await h.element!.updateComplete;
  expect(exp(h.element!)).toEqual(['a']);
  // a second grid on the same host replaces the first
  const h2 = createTreeGrid(host, { data: org(), columns: cols });
  expect(h.destroyed).toBe(true);
  expect(host.children.length).toBe(1);
  h2.destroy();
  expect(host.children.length).toBe(0);
  expect(() => h2.destroy()).not.toThrow();
  expect(() => h2.setOptions({ columns: [] })).not.toThrow();
  expect(events).toEqual(['ready']);
  // detached host and zero width host
  const detached = document.createElement('div');
  const h3 = createTreeGrid(detached, { data: org(), columns: cols });
  expect(detached.children.length).toBe(1);
  h3.destroy();
  // deferred mount
  const h4 = createTreeGrid(host, { data: org() }, { mount: false });
  expect(h4.mounted).toBe(false);
  h4.mount();
  expect(h4.mounted).toBe(true);
  h4.destroy();
});
