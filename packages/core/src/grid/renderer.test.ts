import { expect, it, vi } from 'vitest';
import { createGrid } from './create-grid.js';
import type { Intent, RenderFrame, RendererAdapter } from './renderer.js';
import { renderGridCellText } from './renderer.js';

const rows = [
  { id: 'a', price: 6 },
  { id: 'b', price: 2 },
];
const columns = [{ id: 'price', field: 'price' }] as const;
const options = {
  batching: 'sync' as const,
  rows,
  columns,
  getRowId: (row: (typeof rows)[number]) => row.id,
};

function recorder() {
  const frames: RenderFrame[] = [];
  let dispatch: ((intent: Intent) => void) | undefined;
  const renderer: RendererAdapter = {
    role: 'grid',
    connect: ({ dispatchIntent }) => {
      dispatch = dispatchIntent;
    },
    render: (frame) => {
      frames.push(frame);
    },
  };
  return { renderer, frames, send: (intent: Intent) => dispatch?.(intent) };
}

it('delivers serializable frames to two renderers and preserves state on swap', async () => {
  const api = createGrid(options);
  const table = recorder();
  const debug = recorder();
  await api.attachRenderer(table.renderer);
  await api.attachRenderer(debug.renderer);
  expect(api.getLifecyclePhase()).toBe('ready');
  table.send({ type: 'sort', sort: [{ columnId: 'price', direction: 'asc' }] });
  await Promise.resolve();
  table.send({ type: 'select', rowIds: ['b'] });
  await Promise.resolve();
  debug.send({ type: 'scroll', top: 48, left: 12 });
  await Promise.resolve();

  const frame = table.frames.at(-1);
  expect(frame).toEqual(debug.frames.at(-1));
  expect(JSON.parse(JSON.stringify(frame))).toEqual(frame);
  expect(frame?.rows[0]).toEqual({ id: 'b', cells: [2], selected: true });
  expect(frame?.scroll).toEqual({ top: 48, left: 12 });
  expect(frame?.columns[0]).not.toBe(api.getColumns()[0]);

  const state = api.getState();
  api.detachRenderer(table.renderer);
  const list = recorder();
  await api.attachRenderer(list.renderer);
  expect(api.getState()).toBe(state);
  expect(list.frames[0]).toEqual(frame);
  table.send({ type: 'select', rowIds: ['a'] });
  expect(api.getState()).toBe(state);
});

it('coalesces intermediate updates for a slow renderer', async () => {
  const api = createGrid(options);
  const versions: number[] = [];
  let unblock: (() => void) | undefined;
  const adapter: RendererAdapter = {
    role: 'grid',
    render(frame) {
      versions.push(frame.version);
      if (frame.version === 1)
        return new Promise((resolve) => {
          unblock = resolve;
        });
    },
  };
  await api.attachRenderer(adapter);
  api.setSelection(['a']);
  api.setSelection(['b']);
  api.setSelection([]);
  expect(versions).toEqual([0, 1]);
  unblock?.();
  await Promise.resolve();
  expect(versions).toEqual([0, 1, 3]);
});

it('isolates a failing renderer and aborts its signal on detach', async () => {
  const onRendererError = vi.fn();
  const api = createGrid({ ...options, onRendererError });
  const debug = recorder();
  const reported = new Error('renderer failed');
  let signal: AbortSignal | undefined;
  const bad: RendererAdapter = {
    role: 'treegrid',
    connect: (connection) => {
      signal = connection.signal;
    },
    render(frame) {
      if (frame.version) throw reported;
    },
  };
  await api.attachRenderer(debug.renderer);
  await api.attachRenderer(bad);
  api.setSelection(['a']);
  expect(onRendererError).toHaveBeenCalledWith(reported);
  expect(debug.frames.at(-1)?.rows[0]?.selected).toBe(true);
  api.detachRenderer(bad);
  expect(signal?.aborted).toBe(true);
});

it('writes formatter output as literal text and does not use object toString', async () => {
  const table = document.createElement('table');
  const cell = table.insertRow().insertCell();
  const api = createGrid({
    ...options,
    columns: [
      { ...columns[0], valueFormatter: (value) => `<b>${String(value)}</b>` },
    ],
  });
  await api.attachRenderer({
    role: 'grid',
    render(frame) {
      renderGridCellText(cell, frame.rows[0]?.cells[0]);
    },
  });
  expect(cell.textContent).toBe('<b>6</b>');
  expect(cell.children).toHaveLength(0);
  expect(cell.dir).toBe('auto');
  expect(cell.style.unicodeBidi).toBe('isolate');
  const toString = vi.fn(() => '<b>not called</b>');
  renderGridCellText(cell, { toString });
  expect(toString).not.toHaveBeenCalled();
  expect(cell.textContent).toBe('{}');
});
