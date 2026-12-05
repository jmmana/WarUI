import { expect, it, vi } from 'vitest';
import { createGrid } from './create-grid.js';
import { INSTANCE_ATTRIBUTE } from './input-router.js';
import { createGridEnvironment } from './grid-environment.js';

interface Row {
  id: string;
  n: number;
}
const rows: Row[] = Array.from({ length: 6 }, (_, i) => ({
  id: `r${i}`,
  n: i,
}));
const make = (extra: object = {}) =>
  createGrid<Row>({
    batching: 'sync',
    rows,
    columns: [
      { id: 'id', field: 'id', sortable: true },
      { id: 'n', field: 'n', sortable: true },
    ],
    getRowId: (row) => row.id,
    ...extra,
  });
const key = (name: string) =>
  new KeyboardEvent('keydown', { key: name, bubbles: true, composed: true });

it('ArrowDown dispatched inside the configured container advances one row', () => {
  const host = document.createElement('div');
  const api = make({ inputTarget: host });
  api.focusCell('r0', 'id');
  host.dispatchEvent(key('ArrowDown'));
  expect(api.getFocusedCell()).toEqual({ rowId: 'r1', columnId: 'id' });
  host.dispatchEvent(key('ArrowRight'));
  expect(api.getFocusedCell()).toEqual({ rowId: 'r1', columnId: 'n' });
  host.dispatchEvent(key('ArrowUp'));
  host.dispatchEvent(key('ArrowUp'));
  expect(api.getFocusedCell()?.rowId).toBe('r0');
});

it('follows the sorted order of visible rows', () => {
  const host = document.createElement('div');
  const api = make({ inputTarget: host });
  api.setSort([{ columnId: 'n', direction: 'desc' }]);
  api.focusCell('r5', 'id');
  host.dispatchEvent(key('ArrowDown'));
  expect(api.getFocusedCell()?.rowId).toBe('r4');
});

it('input inside a sibling grid leaves this grid focus unchanged', () => {
  const env = createGridEnvironment();
  const host = document.createElement('div');
  const mine = make({ environment: env, inputTarget: host, instanceId: 'a' });
  const sibling = make({ environment: env, instanceId: 'b' });
  const siblingRoot = document.createElement('div');
  siblingRoot.setAttribute(INSTANCE_ATTRIBUTE, 'b');
  const cell = document.createElement('div');
  siblingRoot.append(cell);
  host.append(siblingRoot);
  mine.focusCell('r2', 'id');
  sibling.focusCell('r0', 'id');
  cell.dispatchEvent(key('ArrowDown'));
  expect(mine.getFocusedCell()).toEqual({ rowId: 'r2', columnId: 'id' });
});

it('after disposal, dispatching the same event invokes zero grid handlers', () => {
  const env = createGridEnvironment();
  const host = document.createElement('div');
  const api = make({ environment: env, inputTarget: host });
  const focus = vi.spyOn(api, 'focusCell');
  expect(env.getNativeListenerCount()).toBeGreaterThan(0);
  api.dispose();
  expect(env.getNativeListenerCount()).toBe(0);
  host.dispatchEvent(key('ArrowDown'));
  expect(focus).not.toHaveBeenCalled();
});

it('handlers exist only while mounted and the focused cell survives target replacement', () => {
  const env = createGridEnvironment();
  const a = document.createElement('div');
  const b = document.createElement('div');
  const onChange = vi.fn();
  const api = make({
    environment: env,
    onInputTargetChange: onChange,
  });
  expect(env.getNativeListenerCount()).toBe(0);
  api.setInputTarget(a);
  api.focusCell('r1', 'id');
  a.dispatchEvent(key('ArrowDown'));
  expect(api.getFocusedCell()?.rowId).toBe('r2');
  api.setInputTarget(b);
  expect(onChange).toHaveBeenLastCalledWith(b, a);
  a.dispatchEvent(key('ArrowDown'));
  expect(api.getFocusedCell()?.rowId).toBe('r2');
  b.dispatchEvent(key('ArrowDown'));
  expect(api.getFocusedCell()?.rowId).toBe('r3');
  api.setInputTarget(undefined);
  expect(env.getNativeListenerCount()).toBe(0);
  expect(api.getInputTarget()).toBeUndefined();
});

it('replacing the target during pointer capture releases the capture', () => {
  const a = document.createElement('div');
  const b = document.createElement('div');
  const release = vi.fn();
  Object.assign(a, {
    hasPointerCapture: () => true,
    releasePointerCapture: release,
  });
  const api = make({ inputTarget: a });
  const down = new Event('pointerdown', { bubbles: true });
  Object.assign(down, { pointerId: 7 });
  a.dispatchEvent(down);
  api.setInputTarget(b);
  expect(release).toHaveBeenCalledWith(7);
});

it('shadow DOM composed paths resolve the owning instance', () => {
  const host = document.createElement('div');
  const api = make({ inputTarget: host, instanceId: 'shadowed' });
  const shadowHost = document.createElement('div');
  const root = shadowHost.attachShadow({ mode: 'open' });
  const grid = document.createElement('div');
  grid.setAttribute(INSTANCE_ATTRIBUTE, 'shadowed');
  const inner = document.createElement('div');
  grid.append(inner);
  root.append(grid);
  host.append(shadowHost);
  api.focusCell('r0', 'id');
  inner.dispatchEvent(key('ArrowDown'));
  expect(api.getFocusedCell()?.rowId).toBe('r1');
});

it('ignores modified keys and already-handled events', () => {
  const host = document.createElement('div');
  const api = make({ inputTarget: host });
  api.focusCell('r0', 'id');
  host.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'ArrowDown', ctrlKey: true }),
  );
  const prevented = new KeyboardEvent('keydown', {
    key: 'ArrowDown',
    cancelable: true,
  });
  prevented.preventDefault();
  host.dispatchEvent(prevented);
  expect(api.getFocusedCell()?.rowId).toBe('r0');
});
