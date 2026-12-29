import { afterEach, describe, expect, it, vi } from 'vitest';
import { setDevMode } from '../../base/dev-warn.js';
import {
  makeDashboard,
  pointerEvent,
  settleDashboard,
} from './__fixtures__/dashboard-layout-test-kit.js';
import type { WarDashboardLayout } from './war-dashboard-layout.js';

afterEach(() => {
  document.body.replaceChildren();
  setDevMode(false);
  vi.restoreAllMocks();
});

const part = (el: WarDashboardLayout, selector: string) =>
  el.shadowRoot!.querySelector<HTMLElement>(selector);

/** Picks panel `a` up by its grip and holds it two columns to the right. */
async function holdPanel(el: WarDashboardLayout): Promise<HTMLElement> {
  const grip = part(el, '.tile[data-id="a"] .grip')!;
  grip.dispatchEvent(pointerEvent('pointerdown', 10, 10));
  grip.dispatchEvent(pointerEvent('pointermove', 10, 400));
  await settleDashboard(el);
  return grip;
}

describe('war-dashboard-layout: a drag the mode or a lock takes away', () => {
  it.each([
    ['view mode', (el: WarDashboardLayout) => void el.setMode('view')],
    ['a lock on the panel', (el: WarDashboardLayout) => el.toggleLock('a')],
  ])('is cancelled by %s and commits nothing', async (_name, revoke) => {
    const el = await makeDashboard({ editable: true });
    const ends: unknown[] = [];
    const phases: string[] = [];
    el.addEventListener('war-drag-end', (event) =>
      ends.push((event as CustomEvent).detail),
    );
    el.addEventListener('war-layout-change', (event) =>
      phases.push((event as CustomEvent<{ phase: string }>).detail.phase),
    );
    const grip = await holdPanel(el);
    revoke(el);
    await settleDashboard(el);
    expect(ends).toEqual([{ id: 'a', cancelled: true }]);
    expect(part(el, '[data-dragging]')).toBeNull();
    expect(part(el, '.placeholder')).toBeNull();
    grip.dispatchEvent(pointerEvent('pointerup', 10, 400));
    await settleDashboard(el);
    expect(phases).not.toContain('commit');
    expect(el.getPanel('a')!.y).toBe(0);
  });
});

describe('war-dashboard-layout: edit session and lock flags', () => {
  it('is clean again once a panel is moved back and unlocked again', async () => {
    const el = await makeDashboard();
    el.beginEdit();
    el.moveItem('a', 0, 4);
    el.moveItem('a', 0, 0);
    expect(el.isDirty).toBe(false);
    el.toggleLock('b');
    expect(el.isDirty).toBe(true);
    el.toggleLock('b');
    expect(el.isDirty).toBe(false);
  });

  it('reverts the lock flags with the positions', async () => {
    const el = await makeDashboard();
    el.updateItem('b', { locked: true });
    await settleDashboard(el);
    el.beginEdit();
    el.toggleLock('a');
    el.toggleLock('b');
    el.revertEdit();
    await settleDashboard(el);
    expect(el.getPanel('a')!.locked).toBeFalsy();
    expect(el.getPanel('b')!.locked).toBe(true);
  });

  it('takes the lock flags a saved layout names and keeps the rest', async () => {
    const el = await makeDashboard();
    el.updateItem('a', { locked: true });
    el.updateItem('b', { draggable: false });
    await settleDashboard(el);
    const saved = el.getLayout();
    el.toggleLock('a');
    await settleDashboard(el);
    el.setLayout(saved);
    await settleDashboard(el);
    expect(el.getPanel('a')!.locked).toBe(true);
    el.setLayout([{ id: 'b', x: 0, y: 4, w: 4, h: 2 }]);
    await settleDashboard(el);
    expect(el.getPanel('b')!.draggable).toBe(false);
  });
});

describe('war-dashboard-layout: warnings and drag cancel zones', () => {
  it('warns about an unknown mode and still goes to view', async () => {
    setDevMode(true);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const el = await makeDashboard({ editable: true });
    el.setMode('preview' as 'view');
    expect(el.mode).toBe('view');
    expect(warn).toHaveBeenCalledWith(
      '[dashboard-layout] invalid mode "preview"',
    );
  });

  it('warns about static panels that share a cell', async () => {
    setDevMode(true);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const at = { x: 0, y: 0, w: 4, h: 2, static: true };
    await makeDashboard({
      editable: true,
      items: [
        { id: 'a', ...at },
        { id: 'b', ...at },
      ],
    });
    expect(warn).toHaveBeenCalledWith(
      '[dashboard-layout] static panels overlap; one is moved',
    );
  });
});

describe('war-dashboard-layout: what an edit session and a removal end', () => {
  it('reverts a layout materialized during the session', async () => {
    const el = await makeDashboard();
    el.beginEdit();
    el.materializeLayout(el.activeBreakpoint);
    el.revertEdit();
    await settleDashboard(el);
    expect(el.getResponsiveState().layouts).toEqual({});
  });

  it.each(['commitEdit', 'revertEdit'] as const)(
    '%s ends a running drag before its event, which carries what stays',
    async (end) => {
      const el = await makeDashboard();
      el.beginEdit();
      await settleDashboard(el);
      await holdPanel(el);
      expect(el.getPanel('a')).toBeTruthy();
      expect(el.getLayout()[0]!.y).not.toBe(0);
      const sent: number[] = [];
      const name = end === 'commitEdit' ? 'war-edit-commit' : 'war-edit-revert';
      el.addEventListener(name, (event) =>
        sent.push(
          (event as CustomEvent<{ layout: { y: number }[] }>).detail.layout[0]!
            .y,
        ),
      );
      el[end]();
      expect(sent).toEqual([0]);
      await settleDashboard(el);
      expect(el.getLayout()[0]!.y).toBe(0);
    },
  );

  it('ends the drag of a panel that is removed', async () => {
    const el = await makeDashboard({ editable: true });
    await holdPanel(el);
    el.removeItem('a');
    await settleDashboard(el);
    expect(el.getLayout().map((p) => p.id)).toEqual(['b', 'c']);
    expect(part(el, '.placeholder')).toBeNull();
  });
});
