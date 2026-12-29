import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  makeDashboard,
  settleDashboard,
} from './__fixtures__/dashboard-layout-test-kit.js';
import { createDashboardEditing } from './dashboard-editing.js';
import type { WarDashboardLayout } from './war-dashboard-layout.js';

afterEach(() => document.body.replaceChildren());

/** The details of every event of a type, as they arrive. */
function listen(el: WarDashboardLayout, type: string): unknown[] {
  const seen: unknown[] = [];
  el.addEventListener(type, (event) => seen.push((event as CustomEvent).detail));
  return seen;
}

const places = (el: WarDashboardLayout) =>
  el.getLayout().map(({ id, x, y, w, h }) => [id, x, y, w, h]);

describe('dashboard editing: locks and structural actions', () => {
  it('says what the flags were and are, by button and by call', async () => {
    const el = await makeDashboard({ editable: true });
    const changes = listen(el, 'war-panel-lock-change');
    const editing = createDashboardEditing(el, { showLockButton: true });
    await settleDashboard(el);
    const button = () =>
      el.querySelector<HTMLButtonElement>('button[slot="actions-a"]');
    expect(button()!.getAttribute('aria-pressed')).toBe('false');
    button()!.click();
    await settleDashboard(el);
    expect(button()!.getAttribute('aria-pressed')).toBe('true');
    expect(el.getLayout()[0]!.locked).toBe(true);
    editing.setPanelLock('a', { locked: false, resizable: false });
    expect(changes).toEqual([
      { id: 'a', locked: true, previous: {}, next: { locked: true } },
      {
        id: 'a',
        locked: false,
        previous: { locked: true },
        next: { locked: false, resizable: false },
      },
    ]);
    el.setMode('view');
    await settleDashboard(el);
    expect(button()).toBeNull();
  });

  it('refuses to add and remove in view mode unless forced', async () => {
    const el = await makeDashboard();
    const rejected = listen(el, 'war-action-rejected');
    const denied = listen(el, 'war-permission-denied');
    const editing = createDashboardEditing(el, {
      permissions: { canRemovePanel: ({ panel }) => panel!.id !== 'b' },
    });
    expect(editing.removePanel('a')).toBe(false);
    expect(editing.addPanel({ id: 'd', x: 0, y: 4, w: 2, h: 2 })).toBe(false);
    expect(editing.removePanel('a', { force: true })).toBe(true);
    await settleDashboard(el);
    expect(editing.removePanel('b', { force: true })).toBe(false);
    expect(el.getLayout().map((p) => p.id)).toEqual(['b', 'c']);
    expect(rejected).toEqual([
      { action: 'removePanel', id: 'a', reason: 'mode' },
      { action: 'addPanel', id: 'd', reason: 'mode' },
    ]);
    expect(denied).toEqual([{ action: 'remove', id: 'b' }]);
  });

  it('keeps the toolbar out of the page in view mode and walks it by keys', async () => {
    const toolbar = document.createElement('div');
    toolbar.innerHTML = '<button>Add</button><button>Done</button>';
    document.body.append(toolbar);
    const el = await makeDashboard();
    const editing = createDashboardEditing(el, { toolbar });
    await settleDashboard(el);
    expect(toolbar.isConnected).toBe(false);
    el.setMode('edit');
    await settleDashboard(el);
    expect(toolbar.isConnected).toBe(true);
    const [add, done] = toolbar.querySelectorAll('button');
    add!.focus();
    add!.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }),
    );
    expect(document.activeElement).toBe(done);
    el.setMode('view');
    await settleDashboard(el);
    editing.close();
    expect(toolbar.isConnected).toBe(true);
  });

  it('asks a panel hook a bounded number of times with 200 panels', async () => {
    const items = Array.from({ length: 200 }, (_, i) => ({
      id: `p${i}`,
      x: i % 12,
      y: Math.floor(i / 12),
      w: 1,
      h: 1,
    }));
    const el = await makeDashboard({ editable: true, items });
    const canMovePanel = vi.fn(() => true);
    createDashboardEditing(el, { permissions: { canMovePanel } });
    await el.updateComplete;
    canMovePanel.mockClear();
    el.requestUpdate();
    await el.updateComplete;
    expect(canMovePanel.mock.calls.length).toBeLessThanOrEqual(400);
  });

  it('keeps positions through view, edit and view again', async () => {
    const el = await makeDashboard();
    const before = places(el);
    el.setMode('edit');
    await settleDashboard(el);
    el.setMode('view');
    await settleDashboard(el);
    expect(places(el)).toEqual(before);
  });
});
