import { afterEach, expect, it, vi } from 'vitest';
import { createGrid, GridConfigError } from './create-grid.js';
import { mountGridDom, scopedGridCss } from './dom-root.js';

type Row = { id: number; name: string };
const rows: Row[] = [
  { id: 1, name: 'a' },
  { id: 2, name: 'b' },
];
const make = (data: Row[] = rows) =>
  createGrid<Row>({
    batching: 'sync',
    rows: data,
    columns: [
      { id: 'id', field: 'id' },
      { id: 'name', field: 'name' },
    ],
    getRowId: (row) => row.id,
  });
const cleanups: (() => void)[] = [];
afterEach(() => {
  for (const fn of cleanups.splice(0)) fn();
});
const stage = () => {
  const outer = document.createElement('div');
  const container = document.createElement('div');
  const sibling = document.createElement('p');
  outer.append(container, sibling);
  document.body.append(outer);
  cleanups.push(() => outer.remove());
  return { outer, container, sibling };
};

it('sets attributes only on the container and nothing on ancestors', async () => {
  const { outer, container } = stage();
  const before = outer.outerHTML.replace(container.outerHTML, '');
  const bodyClass = document.body.className;
  const api = make();
  const dom = await mountGridDom(api, { container, label: 'Rows' });
  expect(container.getAttributeNames()).toEqual(['data-wargrid-owned']);
  expect(outer.getAttributeNames()).toEqual([]);
  expect(document.body.className).toBe(bodyClass);
  const root = dom.getRootElement();
  expect(root.getAttribute('role')).toBe('grid');
  expect(root.getAttribute('aria-label')).toBe('Rows');
  expect(root.querySelectorAll('[role=gridcell]')).toHaveLength(4);
  expect(root.querySelector('[role=gridcell]')?.className).toBe(
    'war-grid-cell',
  );
  expect(scopedGridCss('x')).not.toContain('.war-grid');
  dom.dispose();
  expect(container.childNodes).toHaveLength(0);
  expect(container.hasAttribute('data-wargrid-owned')).toBe(false);
  expect(outer.outerHTML.replace(container.outerHTML, '')).toBe(before);
});

it('keeps slot node identity across renders', async () => {
  const { container } = stage();
  const api = make();
  const dom = await mountGridDom(api, { container, labelledBy: 'title' });
  const toolbar = document.createElement('button');
  dom.setSlot('toolbar', toolbar);
  dom.setSlot('toolbar', toolbar);
  api.setRows([...rows, { id: 3, name: 'c' }]);
  expect(dom.getSlot('toolbar').firstChild).toBe(toolbar);
  expect(dom.getRootElement().contains(toolbar)).toBe(false);
  expect(dom.getRootElement().getAttribute('aria-labelledby')).toBe('title');
  await new Promise((resolve) => setTimeout(resolve));
  api.setRows([]);
  await new Promise((resolve) => setTimeout(resolve));
  expect(dom.getSlot('empty').hasAttribute('hidden')).toBe(false);
  expect(dom.getSlot('toolbar').firstChild).toBe(toolbar);
});

it('removes foreign nodes on the next render and warns in dev mode only', async () => {
  const { container } = stage();
  const api = make();
  const warn = vi.fn();
  const dom = await mountGridDom(api, {
    container,
    label: 'Rows',
    development: true,
    onWarning: warn,
  });
  const foreign = document.createElement('div');
  dom.getRootElement().append(foreign);
  api.setRows([...rows, { id: 3, name: 'c' }]);
  expect(foreign.isConnected).toBe(false);
  expect(warn).toHaveBeenCalledOnce();
  const quiet = stage();
  const silent = vi.fn();
  const other = make();
  const dom2 = await mountGridDom(other, {
    container: quiet.container,
    label: 'Rows',
    development: false,
    onWarning: silent,
  });
  const again = document.createElement('div');
  dom2.getRootElement().append(again);
  other.setRows([]);
  expect(again.isConnected).toBe(false);
  expect(silent).not.toHaveBeenCalled();
});

it('never writes outside the container', async () => {
  const { outer, container, sibling } = stage();
  const records: MutationRecord[] = [];
  const observer = new MutationObserver((list) => records.push(...list));
  observer.observe(outer, {
    subtree: true,
    attributes: true,
    childList: true,
    characterData: true,
  });
  const api = make();
  const dom = await mountGridDom(api, { container, label: 'Rows' });
  dom.setSlot('footer', document.createElement('span'));
  api.setRows([...rows, { id: 3, name: 'c' }]);
  dom.dispose();
  records.push(...observer.takeRecords());
  observer.disconnect();
  expect(records.length).toBeGreaterThan(0);
  for (const record of records) {
    expect(record.target).not.toBe(outer);
    expect(record.target).not.toBe(sibling);
    expect(record.target).not.toBe(document.body);
  }
  expect(records.some((record) => record.target === container)).toBe(true);
});

it('works inside a shadow root and with grids sharing a parent', async () => {
  const host = document.createElement('div');
  document.body.append(host);
  cleanups.push(() => host.remove());
  const shadow = host.attachShadow({ mode: 'open' });
  const first = document.createElement('div');
  const second = document.createElement('div');
  shadow.append(first, second);
  const one = await mountGridDom(make(), {
    container: first,
    label: 'One',
    classPrefix: 'one',
  });
  const two = await mountGridDom(make([rows[0] as Row]), {
    container: second,
    label: 'Two',
    classPrefix: 'two',
  });
  expect(one.getRootElement().getRootNode()).toBe(shadow);
  expect(document.querySelector('[role=grid]')).toBeNull();
  expect(one.getRootElement().querySelectorAll('.one-row')).toHaveLength(3);
  expect(two.getRootElement().querySelectorAll('.two-row')).toHaveLength(2);
});

it('restores a root the consumer removed and validates options', async () => {
  const { container } = stage();
  const api = make();
  const dom = await mountGridDom(api, { container, label: 'Rows' });
  dom.getRootElement().remove();
  api.setRows([rows[0] as Row]);
  expect(dom.getRootElement().parentNode).toBe(container);
  await expect(mountGridDom(make(), { container, label: '' })).rejects.toThrow(
    GridConfigError,
  );
  await expect(
    mountGridDom(make(), { container, label: 'x', classPrefix: 'Bad Prefix' }),
  ).rejects.toThrow(GridConfigError);
  api.dispose();
  expect(container.childNodes).toHaveLength(0);
});
