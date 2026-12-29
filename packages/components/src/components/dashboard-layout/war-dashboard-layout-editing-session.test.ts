import { afterEach, describe, expect, it } from 'vitest';
import {
  makeDashboard,
  settleDashboard,
} from './__fixtures__/dashboard-layout-test-kit.js';
import { createDashboardEditing } from './dashboard-editing.js';
import type { WarDashboardLayout } from './war-dashboard-layout.js';

afterEach(() => document.body.replaceChildren());

const listen = (el: WarDashboardLayout, type: string): unknown[] => {
  const seen: unknown[] = [];
  el.addEventListener(type, (event) =>
    seen.push((event as CustomEvent).detail),
  );
  return seen;
};
const snapshot = (el: WarDashboardLayout) =>
  el.getLayout().map((p) => ({ ...p }));

describe('dashboard editing: session', () => {
  it('cancels moves, locks, added and removed panels', async () => {
    const el = await makeDashboard();
    const editing = createDashboardEditing(el, { session: {} });
    const before = snapshot(el);
    el.beginEdit();
    await settleDashboard(el);
    el.moveItem('a', 0, 4);
    editing.setPanelLock('b', { resizable: false });
    editing.removePanel('c');
    editing.addPanel({ id: 'z', x: 0, y: 8, w: 2, h: 2 });
    await settleDashboard(el);
    expect(editing.isDirty).toBe(true);
    el.revertEdit();
    await settleDashboard(el);
    expect(snapshot(el)).toEqual(before);
    expect(editing.isDirty).toBe(false);
  });

  it('is clean again after a move back, and says when it changes', async () => {
    const el = await makeDashboard();
    const dirty = listen(el, 'war-dirty-change');
    const editing = createDashboardEditing(el, { session: {} });
    el.setMode('edit');
    await settleDashboard(el);
    const { x, y } = el.getPanel('b')!;
    el.moveItem('b', x, y + 4);
    await settleDashboard(el);
    el.moveItem('b', x, y);
    await settleDashboard(el);
    expect(editing.isDirty).toBe(false);
    expect(dirty).toEqual([{ isDirty: true }, { isDirty: false }]);
  });

  it('puts the changed panels in the commit event', async () => {
    const el = await makeDashboard();
    createDashboardEditing(el, { session: {} });
    const commits = listen(el, 'war-edit-commit') as {
      changes: { id: string; kind: string }[];
    }[];
    el.beginEdit();
    await settleDashboard(el);
    el.resizeItem('a', 3, 3);
    await settleDashboard(el);
    el.commitEdit();
    expect(commits[0]!.changes.find((c) => c.id === 'a')!.kind).toBe('changed');
  });

  it('keeps or drops unsaved changes on the way out, as autoCommit says', async () => {
    for (const autoCommit of [true, false]) {
      const el = await makeDashboard();
      createDashboardEditing(el, { session: { autoCommit } });
      el.setMode('edit');
      await settleDashboard(el);
      el.resizeItem('a', 2, 2);
      await settleDashboard(el);
      el.setMode('view');
      await settleDashboard(el);
      expect(el.getPanel('a')!.w).toBe(autoCommit ? 2 : 4);
      el.remove();
    }
  });

  it('cancels when the permission goes away', async () => {
    const el = await makeDashboard();
    let mayEdit = true;
    const editing = createDashboardEditing(el, {
      session: {},
      permissions: { canEdit: () => mayEdit },
    });
    el.setMode('edit');
    await settleDashboard(el);
    el.resizeItem('a', 2, 2);
    await settleDashboard(el);
    mayEdit = false;
    await editing.updatePermissions();
    await settleDashboard(el);
    expect(el.mode).toBe('view');
    expect(el.getPanel('a')!.w).toBe(4);
  });
});
