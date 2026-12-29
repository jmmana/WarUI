import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  makeDashboard,
  pointerEvent,
  settleDashboard,
} from './__fixtures__/dashboard-layout-test-kit.js';
import { createDashboardEditing } from './dashboard-editing.js';
import type { WarDashboardLayout } from './war-dashboard-layout.js';

afterEach(() => document.body.replaceChildren());

const part = (el: WarDashboardLayout, selector: string) =>
  el.shadowRoot!.querySelector<HTMLButtonElement>(selector);
const handle = (el: WarDashboardLayout, id: string) =>
  part(el, `.tile[data-id="${id}"] .handle`);
const grip = (el: WarDashboardLayout, id: string) =>
  part(el, `.tile[data-id="${id}"] .grip`);

/** The details of every event of a type, as they arrive. */
function listen(el: WarDashboardLayout, type: string): unknown[] {
  const seen: unknown[] = [];
  el.addEventListener(type, (event) => seen.push((event as CustomEvent).detail));
  return seen;
}

describe('dashboard editing: canEdit', () => {
  it.each([
    ['returns false', () => false],
    [
      'throws',
      () => {
        throw new Error('no');
      },
    ],
  ])('blocks every way into edit mode when it %s', async (_name, canEdit) => {
    const el = await makeDashboard();
    const denied = listen(el, 'war-permission-denied');
    const changes = listen(el, 'war-mode-change');
    createDashboardEditing(el, { permissions: { canEdit } });
    expect(el.setMode('edit')).toBe(false);
    el.beginEdit();
    await settleDashboard(el);
    el.editable = true;
    await settleDashboard(el);
    expect(el.mode).toBe('view');
    expect(denied).toContainEqual({ action: 'enterEdit' });
    expect(changes).toEqual([]);
  });

  it('allows, and leaves edit mode when a permission is taken back', async () => {
    const el = await makeDashboard();
    let role = 'admin';
    const changes = listen(el, 'war-mode-change');
    const editing = createDashboardEditing(el, {
      context: () => role,
      permissions: { canEdit: ({ context }) => context === 'admin' },
    });
    expect(el.setMode('edit')).toBe(true);
    await settleDashboard(el);
    expect(editing.getMode()).toBe('edit');
    role = 'guest';
    expect(await editing.updatePermissions()).toBe(false);
    await settleDashboard(el);
    expect(el.mode).toBe('view');
    expect(changes).toEqual([
      { previousMode: 'view', mode: 'edit', source: 'api' },
      { previousMode: 'edit', mode: 'view', source: 'permission' },
    ]);
  });

  it('is pending while an async answer is awaited, and asks once', async () => {
    const el = await makeDashboard();
    let answer: (allowed: boolean) => void = () => {};
    const canEdit = vi.fn(
      () => new Promise<boolean>((resolve) => (answer = resolve)),
    );
    const pending = listen(el, 'war-edit-pending');
    const editing = createDashboardEditing(el, { permissions: { canEdit } });
    expect(el.setMode('edit')).toBe(false);
    expect(editing.isPending).toBe(true);
    answer(true);
    await settleDashboard(el);
    expect(el.mode).toBe('edit');
    expect(editing.isPending).toBe(false);
    expect(canEdit).toHaveBeenCalledTimes(1);
    expect(pending).toEqual([{ pending: true }, { pending: false }]);
  });
});

describe('dashboard editing: the guard before a mode change', () => {
  it.each([
    ['false', () => false],
    ['a promise of false', () => Promise.resolve(false)],
    ['a rejected promise', () => Promise.reject(new Error('no'))],
  ])('keeps the mode on %s', async (_name, beforeModeChange) => {
    const el = await makeDashboard();
    const editing = createDashboardEditing(el, { beforeModeChange });
    expect(await editing.applyMode('edit')).toBe(false);
    expect(el.mode).toBe('view');
  });

  it('lets a later request replace a waiting one, and ignores an unknown mode', async () => {
    const el = await makeDashboard();
    const answers: ((ok: boolean) => void)[] = [];
    const editing = createDashboardEditing(el, {
      beforeModeChange: () => new Promise((resolve) => answers.push(resolve)),
    });
    const first = editing.applyMode('edit');
    const second = editing.applyMode('edit');
    await settleDashboard(el);
    answers.forEach((answer) => answer(true));
    expect([await first, await second]).toEqual([false, true]);
    expect(await editing.applyMode('preview' as 'view')).toBe(false);
    expect(el.mode).toBe('edit');
  });
});

describe('dashboard editing: panel rules', () => {
  it('applies defaults, which a panel overrides', async () => {
    const el = await makeDashboard({ editable: true });
    el.updateItem('b', { draggable: true, resizable: true });
    createDashboardEditing(el, {
      defaults: { draggable: false, resizable: false },
    });
    await settleDashboard(el);
    expect(grip(el, 'a')!.disabled).toBe(true);
    expect(grip(el, 'b')!.disabled).toBe(false);
    expect(handle(el, 'a')).toBeNull();
    expect(handle(el, 'b')).not.toBeNull();
  });

  it('allows an action only when the flags and the hook do', async () => {
    const el = await makeDashboard({ editable: true });
    el.updateItem('c', { draggable: false });
    const denied = listen(el, 'war-permission-denied');
    const editing = createDashboardEditing(el, {
      permissions: {
        canMovePanel: ({ panel }) => panel!.id !== 'a',
        canResizePanel: ({ panel }) => panel!.id !== 'b',
        canLockPanel: () => false,
      },
    });
    await settleDashboard(el);
    expect([grip(el, 'a')!.disabled, grip(el, 'b')!.disabled]).toEqual([
      true,
      false,
    ]);
    expect(grip(el, 'c')!.disabled).toBe(true);
    expect([!!handle(el, 'a'), !!handle(el, 'b')]).toEqual([true, false]);
    expect(el.moveItem('a', 0, 4)).toBe(false);
    expect(el.resizeItem('b', 4, 4)).toBe(false);
    el.toggleLock('a');
    expect(el.getPanel('a')!.locked).toBeFalsy();
    expect(denied).toEqual([
      { action: 'move', id: 'a' },
      { action: 'resize', id: 'b' },
      { action: 'lock', id: 'a' },
    ]);
    editing.close();
    await settleDashboard(el);
    expect(grip(el, 'a')!.disabled).toBe(false);
    expect(el.moveItem('a', 0, 4)).toBe(true);
  });

  it('says a panel that may not be picked up is locked', async () => {
    const el = await makeDashboard({ editable: true });
    el.updateItem('a', { draggable: false });
    await settleDashboard(el);
    const said = listen(el, 'war-announce');
    part(el, '.tile[data-id="a"]')!.dispatchEvent(
      new KeyboardEvent('keydown', { key: ' ', bubbles: true }),
    );
    await settleDashboard(el);
    expect(said).toContainEqual({ message: 'A is locked' });
  });

  it.each([
    [undefined, 0],
    ['nearest' as const, 2],
  ])('drops on a static panel with dropOnStatic %s', async (dropOnStatic, y) => {
    const el = await makeDashboard({ editable: true });
    el.updateItem('b', { static: true });
    createDashboardEditing(el, { dropOnStatic });
    await settleDashboard(el);
    const from = grip(el, 'a')!;
    from.dispatchEvent(pointerEvent('pointerdown', 10, 10));
    from.dispatchEvent(pointerEvent('pointermove', 410, 10));
    from.dispatchEvent(pointerEvent('pointerup', 410, 10));
    await settleDashboard(el);
    expect(el.getPanel('b')!.x).toBe(4);
    expect(el.getPanel('a')!.y).toBe(y);
  });
});

describe('dashboard view mode and static panels', () => {
  /** The elements of a panel that a page can see, with their classes. */
  const shape = (el: WarDashboardLayout, id: string) =>
    [...el.shadowRoot!.querySelectorAll(`.tile[data-id="${id}"] *`)].map(
      (node) => `${node.localName}.${node.getAttribute('class') ?? ''}`,
    );

  it('renders no handle in view mode, and one in edit mode', async () => {
    const el = await makeDashboard();
    const view = shape(el, 'a');
    expect(view).toMatchInlineSnapshot(`
      [
        "header.war-dash__header",
        "slot.",
        "span.title war-dash__title",
        "bdi.",
        "slot.",
        "slot.",
        "button.grip war-dash__grip",
        "slot.",
        "div.body overflow-scroll war-dash__body",
        "slot.",
      ]
    `);
    el.setMode('edit');
    await settleDashboard(el);
    const edit = shape(el, 'a');
    expect(edit).toHaveLength(view.length + 1);
    expect(edit.at(-1)).toContain('button.handle');
  });

  it('gives the handles back as soon as static is off', async () => {
    const el = await makeDashboard({ editable: true });
    el.updateItem('a', { static: true });
    createDashboardEditing(el, { hideLockedGrips: true });
    await settleDashboard(el);
    expect(handle(el, 'a')).toBeNull();
    expect(grip(el, 'a')!.disabled).toBe(true);
    expect(el.hasAttribute('data-hide-locked-grips')).toBe(true);
    el.updateItem('a', { static: false });
    await settleDashboard(el);
    expect(handle(el, 'a')).not.toBeNull();
    expect(grip(el, 'a')!.disabled).toBe(false);
  });
});
