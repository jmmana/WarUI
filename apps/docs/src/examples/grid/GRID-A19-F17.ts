import { animateRowMoves } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountPageDemo, pageRows } from './_demo/page-demo.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  animateRowMoves,
  defineWarGrid,
  type ColumnDef,
  type WarGridElement,
} from '@warlockcode/warui-core';

defineWarGrid();

const pageRows = Array.from({ length: 500 }, (_, i) => ({
  id: i + 1,
  subject: \`Ticket \${i + 1}\`,
  owner: ['Ana', 'Ben', 'Cleo', 'Dev'][(i * 7) % 4]!,
  amount: (i * 7919) % 900,
}));
const pageColumns: ColumnDef<any>[] = [
  { id: 'id', header: 'Id', field: 'id', width: 80 },
  { id: 'subject', header: 'Subject', field: 'subject', width: 220 },
  { id: 'owner', header: 'Owner', field: 'owner', width: 120 },
  { id: 'amount', header: 'Amount', field: 'amount', width: 120 },
];
const panel = target.appendChild(document.createElement('div'));
const addOutput = (label: string, initial = '', _title?: string) => {
  const result = panel.appendChild(document.createElement('output'));
  result.setAttribute('aria-label', label);
  result.value = initial;
  return result;
};
const toolbar = target.appendChild(document.createElement('div'));
const addButton = (
  label: string,
  run: () => void,
  _options?: { primary?: boolean; pressed?: boolean },
) => {
  const element = toolbar.appendChild(document.createElement('button'));
  element.type = 'button';
  element.textContent = label;
  element.addEventListener('click', run);
  return element;
};
let rows = pageRows.slice(0, 12);
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.label = 'Tickets';
warGrid.rowData = pageRows;
warGrid.columns = pageColumns;
warGrid.gridOptions = {
  getRowId: (row: any) => row.id,
  defaultColDef: { sortable: true },
};
warGrid.viewOptions = {
  getRows: () => rows,
};
target.append(warGrid, panel);
const moved = addOutput('Rows animated', '0');
addButton('Shuffle', () => {
  rows = [...rows].sort(() => Math.random() - 0.5);
  moved.textContent = String(
    animateRowMoves(warGrid.view!.gridElement, () => warGrid.refresh()),
  );
});
`;

export default {
  featureId: 'GRID-A19-F17',
  title: 'Row animation respecting reduced motion',
  description:
    'Animates row position and height changes when rows are sorted, filtered, inserted or removed, so users can follow what moved. Motion is disabled or reduced automatically when the user prefers reduced motion.',
  expectedBehavior:
    'Shuffling slides the rows to their new places; with reduced motion they jump.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'animateRowMoves',
      description: 'Slides moved rows',
    },
    {
      kind: 'Option',
      name: 'does nothing with reduced motion.',
      description: '',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    let rows = pageRows.slice(0, 12);
    const { demo } = mountPageDemo(target, { view: { getRows: () => rows } });
    const moved = demo.output('Rows animated', '0');
    demo.button('Shuffle', () => {
      rows = [...rows].sort(() => Math.random() - 0.5);
      moved.textContent = String(
        animateRowMoves(demo.view.gridElement, () => demo.refresh()),
      );
    });
  },
} satisfies Example;
