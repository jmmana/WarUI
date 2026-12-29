import { afterEach, describe, expect, it } from 'vitest';
import {
  makeDashboard,
  settleDashboard,
} from './__fixtures__/dashboard-layout-test-kit.js';
import { createDashboardEditing } from './dashboard-editing.js';
import type { WarDashboardLayout } from './war-dashboard-layout.js';

afterEach(() => document.body.replaceChildren());

const grip = (el: WarDashboardLayout, id: string) =>
  el.shadowRoot!.querySelector<HTMLButtonElement>(
    `.tile[data-id="${id}"] .grip`,
  );

/** The details of every event of a type, as they arrive. */
function listen(el: WarDashboardLayout, type: string): unknown[] {
  const seen: unknown[] = [];
  el.addEventListener(type, (event) => seen.push((event as CustomEvent).detail));
  return seen;
}

describe('dashboard editing: answers that arrive late', () => {
  /** A hook whose answers the test gives, in any order. */
  function later() {
    const answers: ((ok: boolean) => void)[] = [];
    const ask = () => new Promise<boolean>((resolve) => answers.push(resolve));
    return { ask, answers };
  }

  it('drops a waiting guard when closed', async () => {
    const el = await makeDashboard();
    const guard = later();
    const editing = createDashboardEditing(el, { beforeModeChange: guard.ask });
    const request = editing.applyMode('edit');
    await settleDashboard(el);
    editing.close();
    guard.answers[0]!(true);
    expect(await request).toBe(false);
    await settleDashboard(el);
    expect(el.mode).toBe('view');
    expect(editing.isPending).toBe(false);
    expect(await editing.applyMode('edit')).toBe(false);
  });

  it('does nothing with a permission answer after close', async () => {
    const el = await makeDashboard({ editable: true });
    const hook = later();
    let first = true;
    const editing = createDashboardEditing(el, {
      permissions: {
        canEdit: () => (first ? ((first = false), true) : hook.ask()),
      },
    });
    const events = [
      ...['war-permission-denied', 'war-mode-change', 'war-edit-pending'],
    ].map((type) => listen(el, type));
    const update = editing.updatePermissions();
    editing.close();
    hook.answers[0]!(false);
    await update;
    await settleDashboard(el);
    expect(el.mode).toBe('edit');
    expect(events.flat()).toEqual([]);
  });

  it('lets only the latest permission question act', async () => {
    const el = await makeDashboard();
    const hook = later();
    const editing = createDashboardEditing(el, {
      permissions: { canEdit: hook.ask },
    });
    const entering = editing.applyMode('edit');
    hook.answers[0]!(true);
    await entering;
    await settleDashboard(el);
    const denied = listen(el, 'war-permission-denied');
    const older = editing.updatePermissions();
    const newer = editing.updatePermissions();
    hook.answers[2]!(true);
    await newer;
    hook.answers[1]!(false);
    await older;
    await settleDashboard(el);
    expect(el.mode).toBe('edit');
    expect(denied).toEqual([]);
  });

  it('does not enter after a revocation, though an older yes is waiting', async () => {
    const el = await makeDashboard();
    let allowed = true;
    const guard = later();
    const editing = createDashboardEditing(el, {
      permissions: { canEdit: () => allowed },
      beforeModeChange: guard.ask,
    });
    const denied = listen(el, 'war-permission-denied');
    const request = editing.applyMode('edit');
    await settleDashboard(el);
    allowed = false;
    await editing.updatePermissions();
    guard.answers[0]!(true);
    expect(await request).toBe(false);
    await settleDashboard(el);
    expect(el.mode).toBe('view');
    expect(editing.isPending).toBe(false);
    expect(denied).toEqual([{ action: 'enterEdit' }]);
  });

  it('leaves a direct edit alone once closed', async () => {
    const el = await makeDashboard();
    const editing = createDashboardEditing(el, {
      permissions: { canEdit: () => false },
    });
    el.editable = true;
    // Added after the rules' own listener: closes between it and its microtask.
    el.addEventListener('war-edit-mode-change', () => editing.close());
    await settleDashboard(el);
    expect(el.editable).toBe(true);
  });

  it('keeps the gates of a second set of rules when the first closes again', async () => {
    const el = await makeDashboard({ editable: true });
    const first = createDashboardEditing(el);
    first.close();
    createDashboardEditing(el, { defaults: { draggable: false } });
    first.close();
    await settleDashboard(el);
    expect(grip(el, 'a')!.disabled).toBe(true);
  });
});
