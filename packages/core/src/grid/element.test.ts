import { expect, it, vi } from 'vitest';
import { defineWarGrid } from './element.js';

type El = HTMLElement & {
  rowData: Record<string, unknown>[] | undefined;
  rowHeight: number | undefined;
  theme: string | undefined;
  selectionMode: string;
  api: { getRowCount(): number } | undefined;
};
const tag = defineWarGrid();
const rows = [
  { id: 1, name: 'a' },
  { id: 2, name: 'b' },
];
const make = () => {
  const el = document.createElement(tag) as El;
  el.rowData = rows;
  return el;
};

it('registers twice without throwing', () => {
  expect(defineWarGrid()).toBe('war-grid');
  expect(() => defineWarGrid()).not.toThrow();
});

it('keeps attributes and properties in sync, property winning', () => {
  const el = make();
  el.setAttribute('theme', 'dark');
  expect(el.theme).toBe('dark');
  el.theme = 'light';
  expect(el.getAttribute('theme')).toBe('light');
  el.setAttribute('row-height', '40');
  expect(el.rowHeight).toBe(40);
  el.rowHeight = 30;
  expect(el.getAttribute('row-height')).toBe('30');
  el.setAttribute('selection-mode', '');
  expect(el.selectionMode).toBe('single');
});

it('applies properties set before upgrade over attributes', () => {
  const pre = document.createElement('war-grid-late');
  (pre as unknown as Record<string, unknown>).theme = 'dark';
  pre.setAttribute('theme', 'light');
  customElements.define(
    'war-grid-late',
    class extends (customElements.get(tag) as CustomElementConstructor) {},
  );
  document.body.append(pre);
  expect((pre as unknown as El).theme).toBe('dark');
  expect(pre.getAttribute('theme')).toBe('dark');
  pre.remove();
});

it('disposes on disconnect and restores on reconnect', () => {
  const el = make();
  document.body.append(el);
  expect(el.shadowRoot?.querySelectorAll('[role=gridcell]')).toHaveLength(4);
  expect(el.api?.getRowCount()).toBe(2);
  el.remove();
  expect(el.shadowRoot?.querySelector('[role=grid]')).toBeNull();
  expect(el.api).toBeUndefined();
  document.body.append(el);
  expect(el.shadowRoot?.querySelectorAll('[role=gridcell]')).toHaveLength(4);
  el.remove();
});

it('dispatches bubbling composed events', () => {
  const el = make();
  el.selectionMode = 'single';
  document.body.append(el);
  const click = vi.fn();
  const change = vi.fn();
  document.addEventListener('war-cell-click', click);
  document.addEventListener('war-selection-change', change);
  el.shadowRoot
    ?.querySelectorAll('[role=gridcell]')[3]
    ?.dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true }));
  const event = click.mock.calls[0]?.[0] as CustomEvent;
  expect(event.composed).toBe(true);
  expect(event.detail).toEqual({ rowIndex: 1, columnId: 'name', value: 'b' });
  expect((change.mock.calls[0]?.[0] as CustomEvent).detail).toEqual({
    rowIndices: [1],
  });
  document.removeEventListener('war-cell-click', click);
  document.removeEventListener('war-selection-change', change);
  el.remove();
});

it('re-renders when rowData is assigned', () => {
  const el = make();
  document.body.append(el);
  el.rowData = [{ id: 9, name: 'z' }];
  expect(el.api?.getRowCount()).toBe(1);
  el.remove();
});

it('honors getRowId from a config assigned after connection', () => {
  const el = document.createElement(tag) as El & { config: unknown };
  document.body.append(el);
  const getRowId = vi.fn((row: Record<string, unknown>) => row['id'] as number);
  el.config = { rowData: rows, getRowId };
  expect(getRowId).toHaveBeenCalled();
  expect(el.api?.getRowCount()).toBe(2);
  el.remove();
});
