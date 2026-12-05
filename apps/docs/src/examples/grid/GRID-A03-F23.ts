import {
  cellFlashCss,
  createCellFlasher,
  paintFlashElement,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

const make = <K extends keyof HTMLElementTagNameMap>(
  doc: Document,
  tag: K,
  text = '',
  label?: string,
) => {
  const el = doc.createElement(tag);
  if (text) el.textContent = text;
  if (label) el.setAttribute('aria-label', label);
  return el;
};
const btn = (doc: Document, label: string, run: () => void) => {
  const b = make(doc, 'button', label);
  b.type = 'button';
  b.addEventListener('click', run);
  return b;
};

const source = `const flasher = createCellFlasher({
  enableCellChangeFlash: true,
  flashDuration: 500,
  fadeDuration: 1000,
  paint: (paint, cell) => paintFlashElement(cellElement(cell), paint),
  onCellFlashed: (e) => console.log(e.rowId, e.columnId),
});
refresher.onCellRefreshed = (e) => flasher.cellChanged(e); // data update
flasher.flashCells({ rowIds: ['m2', 'm3'], columns: ['value'] }); // manual`;

export default {
  featureId: 'GRID-A03-F23',
  title: 'Cell flashing on change',
  description:
    'Changed cells highlight briefly and fade. User edits do not flash unless asked.',
  expectedBehavior:
    'Updated cells flash and fade. Edits made by the user do not flash. flashCells highlights chosen cells. Reduced motion shows a static marker.',
  controls: [
    {
      name: 'flashValue',
      label: 'Flash value column',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'flashDuration',
      label: 'Flash duration (ms)',
      type: 'number',
      default: 500,
      min: 0,
      max: 5000,
    },
    {
      name: 'fadeDuration',
      label: 'Fade duration (ms)',
      type: 'number',
      default: 1000,
      min: 0,
      max: 5000,
    },
  ],
  api: [
    {
      kind: 'Property',
      name: 'enableCellChangeFlash',
      description: 'Per column or grid-wide.',
    },
    {
      kind: 'Property',
      name: 'flashDuration',
      description: 'Milliseconds at full highlight.',
    },
    {
      kind: 'Property',
      name: 'fadeDuration',
      description: 'Milliseconds of the fade.',
    },
    {
      kind: 'Method',
      name: 'flashCells',
      description: 'Flashes cells manually.',
    },
    {
      kind: 'Event',
      name: 'onCellFlashed',
      description: 'Fires when a flash starts.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target, values) {
    const doc = target.ownerDocument;
    const style = doc.createElement('style');
    style.textContent = cellFlashCss;
    const data = Array.from({ length: 6 }, (_, i) => ({
      id: `m${i + 1}`,
      name: `Metric ${i + 1}`,
      value: 100 + i,
    }));
    const table = make(doc, 'table', '', 'Live metrics');
    const cells = new Map<string, HTMLElement>();
    const head = table.createTHead().insertRow();
    for (const h of ['Metric', 'Value']) {
      const th = make(doc, 'th', h);
      th.scope = 'col';
      head.append(th);
    }
    const body = table.createTBody();
    for (const row of data) {
      const tr = body.insertRow();
      tr.insertCell().textContent = row.name;
      const td = tr.insertCell();
      td.textContent = String(row.value);
      td.setAttribute('data-cell', `${row.id}.value`);
      cells.set(`${row.id}.value`, td);
    }
    const status = make(doc, 'p', '', 'Flash status');
    status.setAttribute('role', 'status');
    let flashed = 0;
    const announce = make(doc, 'p', '', 'Flash announcement');
    announce.setAttribute('role', 'status');
    announce.setAttribute('aria-live', 'polite');
    const flasher = createCellFlasher({
      enableCellChangeFlash: false,
      getColumn: () => ({
        enableCellChangeFlash: values['flashValue'] === true,
        flashDuration: Number(values['flashDuration']),
        fadeDuration: Number(values['fadeDuration']),
      }),
      paint: (paint, cell) => {
        const el = cells.get(`${cell.rowId}.${cell.columnId}`);
        if (el) paintFlashElement(el, paint);
      },
      onCellFlashed: () => {
        flashed += 1;
        status.textContent = `Flashed ${flashed} cells`;
      },
      getFocusedCell: () => ({ rowId: 'm1', columnId: 'value' }),
      announce: (t) => {
        announce.textContent = t;
      },
    });
    const set = (id: string, value: number, source: 'update' | 'edit') => {
      const row = data.find((r) => r.id === id);
      if (!row) return;
      const previousValue = row.value;
      row.value = value;
      const td = cells.get(`${id}.value`);
      if (td) td.firstChild!.textContent = String(value);
      flasher.cellChanged({
        rowId: id,
        columnId: 'value',
        previousValue,
        value,
        source,
      });
    };
    let n = 0;
    target.append(
      style,
      table,
      btn(doc, 'Update a value', () => set('m1', 200 + ++n, 'update')),
      btn(doc, 'Edit a value (user edit)', () => set('m2', 300 + ++n, 'edit')),
      btn(doc, 'Flash rows 2 to 4', () => {
        flasher.flashCells({
          rowIds: ['m2', 'm3', 'm4'],
          columns: ['value'],
        });
      }),
      status,
      announce,
    );
  },
} satisfies Example;
