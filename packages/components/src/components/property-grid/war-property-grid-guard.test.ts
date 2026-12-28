import { afterEach, describe, expect, it, vi } from 'vitest';
import { createGrid } from './property-grid-test-utils.js';
import type { WarPropertyGrid } from './war-property-grid.js';
import type { WarPropertyGuardRequest } from './guard-types.js';

afterEach(() => {
  document.body.innerHTML = '';
  vi.restoreAllMocks();
});

type Data = Record<string, unknown>;

const other = (): Data => ({ title: 'other' });

const open = async (props: Partial<WarPropertyGrid> = {}) => {
  const grid = await createGrid({
    value: { title: 'a' },
    updateStrategy: 'mutate',
    guardUnsavedChanges: true,
    ...props,
  });
  await grid.updateComplete;
  return grid;
};

const edit = async (grid: WarPropertyGrid) => {
  await grid.setValue('title', 'mine');
  await grid.updateComplete;
};

const getDialog = (grid: WarPropertyGrid) =>
  grid.renderRoot.querySelector<HTMLDialogElement>('dialog[part="guard"]');

const press = async (grid: WarPropertyGrid, part: string) => {
  await vi.waitFor(() => expect(getDialog(grid)).not.toBeNull());
  getDialog(grid)!
    .querySelector<HTMLButtonElement>(`[part="${part}"]`)!
    .click();
};

const read = (grid: WarPropertyGrid) => (grid.value as Data)['title'];

/** True when the page would ask before closing. */
const isHeld = (): boolean => {
  const event = new Event('beforeunload', { cancelable: true });
  window.dispatchEvent(event);
  return event.defaultPrevented;
};

describe('war-property-grid: the guard of unsaved changes', () => {
  it('binds at once while clean', async () => {
    const grid = await open();
    expect(await grid.replaceData(other())).toBe(true);
    expect(read(grid)).toBe('other');
    expect(getDialog(grid)).toBeNull();
  });

  it('can be cancelled by the event, and skipped with force', async () => {
    const grid = await open({ guardUnsavedChanges: false });
    const seen = vi.fn((event: Event) => event.preventDefault());
    grid.addEventListener('war-before-data-replace', seen);
    expect(await grid.replaceData(other())).toBe(false);
    expect(read(grid)).toBe('a');
    expect(await grid.replaceData(other(), { force: true })).toBe(true);
    expect(seen).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['discard', true, 'other'],
    ['cancel', false, 'mine'],
  ])('asks, and %s does what it says', async (part, result, title) => {
    const grid = await open();
    await edit(grid);
    const done = grid.replaceData(other());
    await press(grid, part);
    expect(await done).toBe(result);
    expect(read(grid)).toBe(title);
    expect(getDialog(grid)).toBeNull();
  });

  it('saves the waiting edits before it binds', async () => {
    const data = { title: 'a' };
    const grid = await open({ value: data, commitMode: 'manual' });
    await edit(grid);
    const saved = vi.fn();
    grid.addEventListener('war-changes-accepted', (event) => {
      saved((event as CustomEvent<{ paths: string[] }>).detail.paths);
    });
    const done = grid.replaceData(other());
    await press(grid, 'save');
    expect(await done).toBe(true);
    expect(data.title).toBe('mine');
    expect(saved).toHaveBeenCalledWith(['title']);
  });

  it('takes Escape as cancel and is an alert dialog', async () => {
    const grid = await open();
    await edit(grid);
    const done = grid.replaceData(other());
    await vi.waitFor(() => expect(getDialog(grid)).not.toBeNull());
    expect(getDialog(grid)!.getAttribute('role')).toBe('alertdialog');
    getDialog(grid)!.dispatchEvent(new Event('cancel', { cancelable: true }));
    expect(await done).toBe(false);
  });

  it('waits for a custom prompt, and a failure cancels', async () => {
    const asked: WarPropertyGuardRequest[] = [];
    const grid = await open({
      guardPrompt: (request) => {
        asked.push(request);
        return Promise.resolve('discard' as const);
      },
    });
    await edit(grid);
    expect(await grid.replaceData(other())).toBe(true);
    expect(asked[0]!.paths).toEqual(['title']);
    await edit(grid);
    grid.guardPrompt = () => Promise.reject(new Error('no'));
    expect(await grid.replaceData({ title: 'x' })).toBe(false);
  });

  it('guards replaceAll of updateSource too', async () => {
    const grid = await open({ guardPrompt: () => 'cancel' });
    await edit(grid);
    const done = grid.updateSource(other(), { policy: 'replaceAll' });
    expect(await done).toBe(false);
    expect(read(grid)).toBe('mine');
  });

  it('holds the page only while dirty and connected', async () => {
    const grid = await open();
    expect(isHeld()).toBe(false);
    await edit(grid);
    expect(isHeld()).toBe(true);
    grid.acceptChanges();
    await grid.updateComplete;
    expect(isHeld()).toBe(false);
    await edit(grid);
    await grid.setValue('title', 'again');
    await grid.updateComplete;
    grid.remove();
    expect(isHeld()).toBe(false);
  });

  it('keeps the other grid guarded', async () => {
    const first = await open({ guardUnsavedChanges: false });
    const second = await open();
    await first.enableUnloadGuard();
    await edit(first);
    await edit(second);
    await first.enableUnloadGuard(false);
    expect(isHeld()).toBe(true);
    second.remove();
    expect(isHeld()).toBe(false);
  });

  it('cancels an open prompt when the grid leaves the page', async () => {
    const grid = await open();
    await edit(grid);
    const done = grid.replaceData(other());
    await vi.waitFor(() => expect(getDialog(grid)).not.toBeNull());
    grid.remove();
    expect(await done).toBe(false);
  });
});
