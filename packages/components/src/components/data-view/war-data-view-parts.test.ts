// The structural parts are in the DOM in their states (DATA-A14-F09).
import { html } from 'lit';
import { afterEach, describe, expect, it, vi } from 'vitest';
import './full.js';
import type { WarDataView } from './war-data-view.js';

afterEach(() => document.body.replaceChildren());

async function mount(props: Record<string, unknown>): Promise<WarDataView> {
  const view = document.createElement('war-data-view') as WarDataView;
  Object.assign(view, { keyField: 'id', fieldMap: { title: 'name' } }, props);
  document.body.append(view);
  for (let i = 0; i < 4; i++) {
    await view.updateComplete;
    await new Promise((done) => setTimeout(done, 20));
  }
  return view;
}

const count = (view: WarDataView, part: string): number =>
  view.shadowRoot!.querySelectorAll(`[part~="${part}"]`).length;
const rows = [{ id: 1, name: 'Fig' }, { id: 2, name: 'Pear' }];
const columns = [{ field: 'id', header: 'Id' }, { field: 'name', header: 'Name' }];

describe('data-view parts', () => {
  it('marks the header, rows, cells and checkboxes of a table', async () => {
    const view = await mount({
      data: rows,
      layout: 'table',
      rowColumns: columns,
      selectionMode: 'checkbox',
    });
    expect(count(view, 'header-cell')).toBe(2);
    expect(count(view, 'row')).toBe(2);
    expect(count(view, 'cell')).toBeGreaterThanOrEqual(4);
    expect(count(view, 'selection-checkbox')).toBeGreaterThan(0);
    expect(view.shadowRoot!.querySelector('[part^="war-"]')).toBeNull();
    // Nothing nested has a shadow root of its own, so there is no exportparts.
    expect(
      [...view.shadowRoot!.querySelectorAll('*')].filter((node) =>
        node.localName.startsWith('war-'),
      ),
    ).toEqual([]);
  });

  it('keeps the cell part around a custom renderer', async () => {
    const view = await mount({
      data: rows,
      itemTemplate: (item: { name: string }) => html`<b>${item.name}</b>`,
    });
    expect(view.shadowRoot!.querySelectorAll('[part="cell content"] > b')).toHaveLength(2);
  });

  it('has the pager, the empty state and the skeletons in their states', async () => {
    const paged = await mount({ data: rows, paging: { mode: 'pager', pageSize: 1 } });
    expect(count(paged, 'pager')).toBeGreaterThan(0);
    const empty = await mount({ data: [] });
    expect(count(empty, 'empty')).toBe(1);
    const loading = await mount({
      data: new Promise(() => undefined),
      skeletonTemplate: () => html`<span></span>`,
    });
    expect(count(loading, 'skeletons')).toBe(1);
    expect(count(loading, 'skeleton')).toBeGreaterThan(0);
  });

  it('keeps the static names when a theme works on the parts', async () => {
    const view = await mount({
      data: rows,
      layout: 'table',
      rowColumns: columns,
      theme: {
        partClassNames: { row: 'my-row', cell: 'my-cell', 'header-cell': 'my-head' },
        partStyles: { row: 'font-weight:700' },
      },
    });
    const root = view.shadowRoot!;
    await vi.waitFor(() => expect(root.querySelector('.my-head')).not.toBeNull());
    const read = (): string[] =>
      [...root.querySelectorAll('[role="columnheader"], [role="gridcell"], [data-war-row]')].map(
        (node) =>
          `${node.getAttribute('part')}/${node.getAttribute('data-part')}/${node.className}`,
      );
    const first = read();
    expect(new Set(first)).toEqual(
      new Set(['header-cell/header-cell/my-head', 'row/row/my-row', 'cell/cell/my-cell']),
    );
    view.theme = { ...view.theme };
    view.data = [...rows];
    await view.updateComplete;
    await new Promise((done) => setTimeout(done, 40));
    expect(read()).toEqual(first);
    expect(root.querySelector('style[data-war-part-styles]')!.textContent).toContain(
      "[part~='row']{font-weight:700}",
    );
  });
});
