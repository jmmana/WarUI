import { afterEach, describe, expect, it } from 'vitest';
import {
  makeDashboard,
  settleDashboard,
} from './__fixtures__/dashboard-layout-test-kit.js';
import { createDashboardEditing } from './dashboard-editing.js';

afterEach(() => document.body.replaceChildren());

const ITEMS = [
  { id: 'a', x: 0, y: 0, w: 4, h: 2, static: true, note: 'mine' },
  { id: 'b', x: 4, y: 0, w: 4, h: 2, locked: false, draggable: false },
];

describe('dashboard editing: stored layouts', () => {
  it('round trips locks and unknown fields and leaves default flags out', async () => {
    const el = await makeDashboard({ items: ITEMS });
    const editing = createDashboardEditing(el);
    const first = editing.serialize({ includeMode: true });
    expect(first).toMatchObject({ schemaVersion: 1, mode: 'view' });
    expect(first.layout[0]).toMatchObject({ static: true, note: 'mine' });
    expect(first.layout[1]).not.toHaveProperty('locked');
    el.moveItem('b', 4, 6);
    el.removeItem('a');
    await settleDashboard(el);
    expect(editing.restore(JSON.stringify(first))).toEqual({
      ok: true,
      mode: 'view',
    });
    await settleDashboard(el);
    expect(editing.serialize({ includeMode: true })).toEqual(first);
  });

  it('migrates the bare list of an older version', async () => {
    const el = await makeDashboard();
    const editing = createDashboardEditing(el);
    const old = [{ id: 'q', x: 0, y: 0, w: 2, h: 2, extra: 1 }];
    expect(editing.restore(old)).toEqual({ ok: true });
    await settleDashboard(el);
    expect(editing.serialize()).toMatchObject({
      schemaVersion: 1,
      layout: [{ id: 'q', extra: 1 }],
    });
  });

  it('refuses bad input, says why and keeps the layout', async () => {
    const el = await makeDashboard();
    const editing = createDashboardEditing(el);
    const errors: string[] = [];
    el.addEventListener('war-layout-error', (e) =>
      errors.push((e as CustomEvent<{ error: string }>).detail.error),
    );
    const before = editing.serialize();
    const bad: [unknown, string][] = [
      ['{oops', 'not JSON'],
      ['null', 'not a dashboard layout'],
      [{ schemaVersion: 9, layout: [] }, 'newer'],
      [{ schemaVersion: 1 }, 'list of panels'],
      [[{ x: 0 }], 'no "id"'],
      [[{ id: 'a', x: 0.5, y: 0, w: 1, h: 1 }], '"x" must be'],
      [[...before.layout, before.layout[0]], 'twice'],
    ];
    for (const [input, reason] of bad) {
      const result = editing.restore(input);
      expect(result.ok ? '' : result.error).toContain(reason);
    }
    expect(errors).toHaveLength(bad.length);
    expect(editing.serialize()).toEqual(before);
  });

  it('keeps the wide layout when stored from a narrow size', async () => {
    const el = await makeDashboard({}, 960);
    const editing = createDashboardEditing(el);
    const first = editing.serialize();
    expect(first.layout.map((p) => p.w)).toEqual([4, 4, 4]);
    expect(editing.restore(first).ok).toBe(true);
    await settleDashboard(el);
    expect(editing.serialize()).toEqual(first);
  });
});
