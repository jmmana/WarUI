import { attachRowDrag } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountPageDemo, pageRows } from './_demo/page-demo.js';

const source =
  "const { grid, demo } = mountPageDemo(target, { rows: pageRows.slice(0, 10) });\nconst bin = demo.output('Bin', 'Drop rows here');\nconst card = document.createElement('button');\ncard.type = 'button';\ncard.className = 'wgd-btn';\ncard.draggable = true;\ncard.textContent = 'New request (drag me)';\ncard.addEventListener('dragstart', (event) => event.dataTransfer?.setData('text/plain', 'New request'));\ndemo.toolbar.append(card);\nconst add = (subject: string) => grid.setRows([{ id: Date.now(), subject, owner: 'Inbox', amount: 0 }, ...grid.getVisibleRows()]);\ncard.addEventListener('click', () => add('New request'));\nattachRowDrag(demo.view.gridElement, { onDrop: ({ rowIds, text }) => !rowIds.length && text && add(text) });\nbin.addEventListener('dragover', (event) => event.preventDefault());\nbin.addEventListener('drop', (event) => {\n  const ids = (event.dataTransfer?.getData('text/plain') ?? '').split(', ');\n  grid.setRows(grid.getVisibleRows().filter((row) => !ids.includes(String(row.id))));\n  bin.textContent = `Removed ${ids.join(', ')}`;\n});";

export default {
  featureId: 'GRID-A19-F23',
  title: 'Drag to and from external drop zones',
  description:
    'Lets rows be dropped onto arbitrary non-grid page elements and accepts external draggable items as new rows. This connects grids to trash bins, folders, calendars or file drops.',
  expectedBehavior:
    'Drag a row onto the bin to remove it; drag the card into the grid to add a row.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'attachRowDrag',
      description:
        'Rows carry plain text for external targets, and external text drops as a new row.',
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
    const { grid, demo } = mountPageDemo(target, {
      rows: pageRows.slice(0, 10),
    });
    const bin = demo.output('Bin', 'Drop rows here');
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'wgd-btn';
    card.draggable = true;
    card.textContent = 'New request (drag me)';
    card.addEventListener('dragstart', (event) =>
      event.dataTransfer?.setData('text/plain', 'New request'),
    );
    demo.toolbar.append(card);
    const add = (subject: string) =>
      grid.setRows([
        { id: Date.now(), subject, owner: 'Inbox', amount: 0 },
        ...grid.getVisibleRows(),
      ]);
    card.addEventListener('click', () => add('New request'));
    attachRowDrag(demo.view.gridElement, {
      onDrop: ({ rowIds, text }) => !rowIds.length && text && add(text),
    });
    bin.addEventListener('dragover', (event) => event.preventDefault());
    bin.addEventListener('drop', (event) => {
      const ids = (event.dataTransfer?.getData('text/plain') ?? '').split(', ');
      grid.setRows(
        grid.getVisibleRows().filter((row) => !ids.includes(String(row.id))),
      );
      bin.textContent = `Removed ${ids.join(', ')}`;
    });
  },
} satisfies Example;
