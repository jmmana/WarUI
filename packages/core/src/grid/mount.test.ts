import { expect, it, vi } from 'vitest';
import {
  getActiveGridCount,
  GridContainerInUseError,
  GridDestroyedError,
  mountGrid,
} from './mount.js';

type Row = { id: number; name: string };
const config = () => ({
  columns: [
    { id: 'id', field: 'id' as const },
    { id: 'name', field: 'name' as const },
  ],
  rowData: Array.from({ length: 100 }, (_, i) => ({
    id: i,
    name: `n${i}`,
  })) as Row[],
});

it('mounts synchronously with grid roles and counts', () => {
  const container = document.createElement('div');
  const mounted = mountGrid(container, config());
  const root = container.querySelector('[role=grid]');
  expect(root?.getAttribute('aria-rowcount')).toBe('101');
  expect(root?.getAttribute('aria-colcount')).toBe('2');
  expect(root?.querySelectorAll('[role=gridcell]')).toHaveLength(200);
  mounted.destroy();
  expect(container.children).toHaveLength(0);
});

it('removes window listeners and treats a second destroy as a no-op', () => {
  const add = vi.spyOn(window, 'addEventListener');
  const remove = vi.spyOn(window, 'removeEventListener');
  const before = getActiveGridCount();
  const mounted = mountGrid(document.createElement('div'), config());
  expect(getActiveGridCount()).toBe(before + 1);
  const added = add.mock.calls.filter(([type]) => type === 'resize');
  expect(added).toHaveLength(1);
  mounted.destroy();
  mounted.destroy();
  const removed = remove.mock.calls.filter(([type]) => type === 'resize');
  expect(removed).toHaveLength(1);
  expect(removed[0]?.[1]).toBe(added[0]?.[1]);
  expect(getActiveGridCount()).toBe(before);
  add.mockRestore();
  remove.mockRestore();
});

it('throws GRID_DESTROYED from every method after destroy', () => {
  const mounted = mountGrid(document.createElement('div'), config());
  mounted.destroy();
  expect(mounted.isDestroyed()).toBe(true);
  for (const call of [
    () => mounted.getGrid(),
    () => mounted.getRoot(),
    () => mounted.updateConfig({}),
  ]) {
    expect(call).toThrow(GridDestroyedError);
    expect(call).toThrow('GRID_DESTROYED');
  }
});

it('rejects a second grid in one container and allows remount after destroy', () => {
  const container = document.createElement('div');
  const first = mountGrid(container, config());
  expect(() => mountGrid(container, config())).toThrow(GridContainerInUseError);
  first.destroy();
  mountGrid(container, config()).destroy();
});

it('destroys when the container is detached or hidden', () => {
  const container = document.createElement('div');
  container.style.display = 'none';
  document.body.append(container);
  const mounted = mountGrid(container, config());
  container.remove();
  expect(() => mounted.destroy()).not.toThrow();
  expect(container.children).toHaveLength(0);
});

it('updates the config and keeps the old state when the update is invalid', () => {
  const container = document.createElement('div');
  const mounted = mountGrid(container, config());
  mounted.updateConfig({ columns: [{ id: 'id', field: 'id' }] });
  expect(
    container.querySelector('[role=grid]')?.getAttribute('aria-colcount'),
  ).toBe('1');
  expect(() =>
    mounted.updateConfig({ columns: [{ id: '' }, { id: '' }] }),
  ).toThrow();
  expect(
    container.querySelector('[role=grid]')?.getAttribute('aria-colcount'),
  ).toBe('1');
  mounted.destroy();
});
