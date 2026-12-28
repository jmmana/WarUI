import { afterEach, expect, it, vi } from 'vitest';
import './exports.js';

afterEach(() => document.body.replaceChildren());

type View = HTMLElement & { updateComplete: Promise<unknown>; [name: string]: unknown };
const virtual = { enabled: true, itemHeight: 32 };
const columns = (pinned: number) =>
  Array.from({ length: 40 }, (_, i) => ({ field: `f${i}`, width: '100px', pinned: i < pinned }));

async function settle(view: View): Promise<void> {
  for (let i = 0; i < 4; i++) {
    await view.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 20));
  }
}

async function make(props: object): Promise<View> {
  const view = document.createElement('war-data-view') as View;
  const data = Array.from({ length: 30 }, (_, id) => ({
    id,
    ...Object.fromEntries(columns(0).map(({ field }) => [field, `${id}-${field}`])),
  }));
  Object.assign(view, { keyField: 'id', layout: 'table', rowColumns: columns(1), data, ...props });
  document.body.append(view);
  await vi.waitFor(() => expect(view.shadowRoot!.querySelector('[role=gridcell]')).not.toBeNull());
  await settle(view);
  return view;
}

/** What virtual columns may leave on a table: cells, their styles, the tracks and the sheets. */
function read(view: View) {
  const cells = [...view.shadowRoot!.querySelectorAll('[role=gridcell], [role=columnheader]')];
  return {
    cells: cells.length,
    styles: [...new Set(cells.map((cell) => cell.getAttribute('style')))],
    tracks: view.style.getPropertyValue('--war-data-view-row-template'),
    sheets: view.shadowRoot!.adoptedStyleSheets.length,
  };
}

it('turned off, the table is as one that never had virtual columns', async () => {
  const view = await make({ virtualization: { ...virtual, columns: true } });
  view.virtualization = virtual;
  await settle(view);
  const off = read(view);
  expect(off).toEqual(read(await make({ virtualization: virtual })));
});

it('a change of pinned columns leaves no style of the earlier ones', async () => {
  const view = await make({ virtualization: { ...virtual, columns: true }, rowColumns: columns(3) });
  view.rowColumns = columns(1);
  await settle(view);
  const fresh = await make({ virtualization: { ...virtual, columns: true } });
  expect(read(view)).toEqual(read(fresh));
});
