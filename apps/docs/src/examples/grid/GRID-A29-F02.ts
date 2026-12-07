import {
  attachGridTooltip,
  createGrid,
  createOverlay,
  renderGridCellText,
  renderGridOverlayText,
  type GridApi,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

interface Row {
  id: number;
  comment: string;
  group: string;
}

const payloads = [
  '<b>literal</b>',
  '<img src="invalid">',
  '&lt;entity&gt;',
  'السطر الأول\nالسطر الثاني',
];
const surfaces = [
  'Header',
  'Header tooltip',
  'Cell tooltip',
  'Group row',
  'No rows overlay',
  'Loading overlay',
];
const source = `renderGridCellText(header, column.header);
attachGridTooltip(header, headerTooltip);
renderGridOverlayText(status, overlay.getOverlayText());`;
export default {
  featureId: 'GRID-A29-F02',
  title: 'Literal headers, tooltips, and overlays',
  description:
    'Inspect how text is displayed on surfaces outside the cell body.',
  expectedBehavior: 'Markup remains visible as literal text on each surface.',
  controls: [],
  api: [
    { kind: 'Method', name: 'renderGridCellText' },
    { kind: 'Method', name: 'attachGridTooltip' },
    { kind: 'Method', name: 'renderGridOverlayText' },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: source,
  },
  render(target) {
    const doc = target.ownerDocument;
    let surface = surfaces[0] ?? '';
    let payload = 0;
    let empty = false;
    let current: GridApi<Row> | undefined;
    const tooltips = new WeakMap<HTMLElement, () => void>();
    const text = () => payloads[payload] ?? '';
    const build = () =>
      createGrid<Row>({
        batching: 'sync',
        getRowId: (row) => String(row.id),
        defaultColDef: { sortable: true },
        rows: empty ? [] : [{ id: 1, comment: 'Feedback', group: text() }],
        columns: [
          { id: 'group', field: 'group', header: 'Group' },
          {
            id: 'comment',
            field: 'comment',
            header: surface === 'Header' ? text() : 'Comment',
          },
        ],
      });
    const demo = mountGridDemo<Row>(target, {
      grid: build(),
      label: 'Safe grid surfaces',
      height: 240,
      selection: 'single',
      editable: [],
      hideStatus: true,
      decorateHeader(cell, columnId) {
        if (surface === 'Header tooltip' && columnId === 'comment')
          attachGridTooltip(cell, text());
      },
      renderCell(host, _row, _columnId, value) {
        renderGridCellText(host, value);
        const cell = host.parentElement;
        if (cell instanceof HTMLElement) {
          tooltips.get(cell)?.();
          tooltips.delete(cell);
          if (surface === 'Cell tooltip')
            tooltips.set(cell, attachGridTooltip(cell, text()));
        }
        return true;
      },
    });
    const status = doc.createElement('p');
    const groups = demo.output('Group rows', '', 'Grouping');
    demo.box('Overlay').append(status);

    const rebuild = () => {
      current?.dispose();
      const grid = build();
      current = grid;
      const overlay = createOverlay(grid, {
        overlayNoRowsText: text(),
        overlayLoadingText: text(),
        loading: surface === 'Loading overlay',
      });
      if (surface === 'No rows overlay') overlay.showNoRowsOverlay();
      status.replaceChildren();
      groups.value = '';
      if (overlay.getOverlay() !== 'none') {
        renderGridOverlayText(status, overlay.getOverlayText());
      } else if (surface === 'Group row') {
        grid.setGroupBy(['group']);
        groups.value = grid
          .getGroupedRows()
          .map((group) => String(group.key))
          .join(' | ');
      }
      demo.setGrid(grid);
    };
    demo.select(
      'Text surface',
      surfaces.map((value) => [value, value] as const),
      (value) => {
        surface = value;
        rebuild();
      },
      surface,
    );
    demo.select(
      'Example text',
      payloads.map((label, index) => [String(index), label] as const),
      (value) => {
        payload = Number(value);
        rebuild();
      },
      '0',
    );
    demo.toggle('Empty dataset', false, (on) => {
      empty = on;
      rebuild();
    });
    rebuild();
  },
} satisfies Example;
