import {
  attachGridTooltip,
  createGrid,
  createOverlay,
  renderGridCellText,
  renderGridOverlayText,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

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
  controls: [
    {
      name: 'surface',
      label: 'Text surface',
      type: 'select',
      default: surfaces[0] ?? '',
      options: surfaces.map((value) => ({ value, label: value })),
    },
    {
      name: 'payload',
      label: 'Example text',
      type: 'select',
      default: '0',
      options: payloads.map((label, index) => ({
        label,
        value: String(index),
      })),
    },
    { name: 'empty', label: 'Empty dataset', type: 'checkbox', default: false },
  ],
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
  render(target, values) {
    const doc = target.ownerDocument;
    const text = payloads[Number(values.payload)] ?? '';
    const surface = values.surface;
    const table = doc.createElement('table');
    table.createCaption().textContent = 'Safe grid surfaces';
    const head = doc.createElement('th');
    head.scope = 'col';
    renderGridCellText(head, surface === 'Header' ? text : 'Comment');
    if (surface === 'Header tooltip') attachGridTooltip(head, text);
    table.createTHead().insertRow().append(head);
    const body = table.createTBody();
    const grid = createGrid({
      rows: values.empty ? [] : [{ comment: 'Feedback', group: text }],
      columns: [
        { id: 'group', field: 'group' },
        { id: 'comment', field: 'comment' },
      ],
      getRowId: () => 1,
      batching: 'sync',
    });
    const overlay = createOverlay(grid, {
      overlayNoRowsText: text,
      overlayLoadingText: text,
      loading: surface === 'Loading overlay',
    });
    if (surface === 'No rows overlay') overlay.showNoRowsOverlay();
    if (overlay.getOverlay() !== 'none') {
      const status = doc.createElement('p');
      renderGridOverlayText(status, overlay.getOverlayText());
      target.append(status);
    } else {
      if (surface === 'Group row') {
        grid.setGroupBy(['group']);
        for (const group of grid.getGroupedRows()) {
          renderGridCellText(body.insertRow().insertCell(), group.key);
        }
      }
      for (const row of grid.getVisibleRows()) {
        const cell = body.insertRow().insertCell();
        renderGridCellText(cell, row.comment);
        if (surface === 'Cell tooltip') attachGridTooltip(cell, text);
      }
    }
    grid.dispose();
    target.append(table);
  },
} satisfies Example;
