import {
  cellFlashCss,
  createCellFlasher,
  createGrid,
  paintFlashElement,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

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
  controls: [],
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
  render(target) {
    const doc = target.ownerDocument;
    const style = doc.createElement('style');
    style.textContent = cellFlashCss;
    const data = Array.from({ length: 6 }, (_, i) => ({
      id: `m${i + 1}`,
      name: `Metric ${i + 1}`,
      value: 100 + i,
    }));
    const grid = createGrid<(typeof data)[number]>({
      batching: 'sync',
      rows: data,
      columns: [
        { id: 'name', field: 'name', header: 'Metric', width: 200 },
        { id: 'value', field: 'value', header: 'Value', width: 140 },
      ],
      getRowId: (row) => row.id,
      defaultColDef: { sortable: true },
    });
    const demo = mountGridDemo(target, {
      grid,
      label: 'Live metrics',
      height: 260,
      selection: 'none',
      editable: [],
    });
    demo.root.append(style);
    const status = demo.output('Flash status', '', 'Flash status');
    let flashed = 0;
    const announce = demo.output('Flash announcement', '', 'Announcement');
    announce.setAttribute('aria-live', 'polite');
    const flashValue = demo.toggle('Flash value column', true, () => undefined);
    const flashDuration = demo.input(
      'Flash duration (ms)',
      { type: 'number', min: '0', max: '5000', value: '500' },
      () => undefined,
    );
    const fadeDuration = demo.input(
      'Fade duration (ms)',
      { type: 'number', min: '0', max: '5000', value: '1000' },
      () => undefined,
    );
    const cellEl = (rowId: string, columnId: string) => {
      const row = data.findIndex((r) => r.id === rowId);
      const col = columnId === 'name' ? 0 : 1;
      return demo.view.gridElement
        .querySelector(`[role=row][data-row="${row}"]`)
        ?.querySelectorAll<HTMLElement>('[role=gridcell]')
        .item(col);
    };
    const flasher = createCellFlasher({
      enableCellChangeFlash: false,
      getColumn: () => ({
        enableCellChangeFlash: flashValue.checked,
        flashDuration: Number(flashDuration.value),
        fadeDuration: Number(fadeDuration.value),
      }),
      paint: (paint, cell) => {
        const el = cellEl(cell.rowId, cell.columnId);
        if (el) paintFlashElement(el, paint);
      },
      onCellFlashed: () => {
        flashed += 1;
        status.value = `Flashed ${flashed} cells`;
      },
      getFocusedCell: () => ({ rowId: 'm1', columnId: 'value' }),
      announce: (t) => {
        announce.value = t;
      },
    });
    const set = (id: string, value: number, source: 'update' | 'edit') => {
      const row = data.find((r) => r.id === id);
      if (!row) return;
      const previousValue = row.value;
      row.value = value;
      demo.refresh();
      flasher.cellChanged({
        rowId: id,
        columnId: 'value',
        previousValue,
        value,
        source,
      });
    };
    let n = 0;
    demo.button('Update a value', () => set('m1', 200 + ++n, 'update'));
    demo.button('Edit a value (user edit)', () => set('m2', 300 + ++n, 'edit'));
    demo.button('Flash rows 2 to 4', () => {
      flasher.flashCells({ rowIds: ['m2', 'm3', 'm4'], columns: ['value'] });
    });
  },
} satisfies Example;
