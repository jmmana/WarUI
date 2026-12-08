import { sortRowsInChunks } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountSortDemo } from './_demo/sort-demo.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  createGrid,
  createSortController,
  defineWarGrid,
  sortRowsInChunks,
  type WarGridElement,
} from '@warlockcode/warui-core';

defineWarGrid();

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
const big = Array.from({ length: 200000 }, (_, i) => ({
  id: i + 1,
  score: (i * 7919) % 100003,
}));
let shown = big;
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
const sortGrid = createGrid({
  manualSorting: true,
  maxSortKeys: 6,
  defaultColDef: { sortable: true },
  rows: big,
  columns: [
    { id: 'id', header: 'Id', field: 'id' },
    { id: 'score', header: 'Score', field: 'score' },
  ],
  getRowId: (row: any) => row.id,
});
const sort = createSortController(sortGrid, {
  onSortChanged: () => warGrid.refresh(),
});
Object.assign(warGrid, {
  label: 'Rows',
  grid: sortGrid,
  viewOptions: {
    getRows: () => sort.rows(),
    getRows: () => shown,
  },
});
target.append(warGrid);
const progress = addOutput('Progress', 'Idle');
addButton('Sort 200,000 rows', () => {
  void sortRowsInChunks(big, (a, b) => a.score - b.score, {
    onSortProgress: (f) => (progress.textContent = \`\${Math.round(f * 100)}%\`),
  }).then((rows) => {
    shown = rows;
    warGrid.refresh();
  });
});
`;

export default {
  featureId: 'GRID-A09-F23',
  title: 'High-Performance Sorting of Large Datasets',
  description:
    'Sort keys are computed once per row and collators are cached. A chunked sort keeps the page responsive on large sets and reports progress.',
  expectedBehavior:
    'Sorting 200,000 rows reports progress and the page stays responsive.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'sortRowsInChunks',
      description: 'Chunked merge sort that yields to the page.',
    },
    { kind: 'Event', name: 'onSortProgress', description: 'Fraction done.' },
  ],
  sources: gridSources(snippet),
  render(target) {
    const big = Array.from({ length: 200000 }, (_, i) => ({
      id: i + 1,
      score: (i * 7919) % 100003,
    }));
    let shown = big;
    const { demo } = mountSortDemo(
      target,
      big,
      [
        { id: 'id', header: 'Id', field: 'id' },
        { id: 'score', header: 'Score', field: 'score' },
      ],
      {},
      { getRows: () => shown },
    );
    const progress = demo.output('Progress', 'Idle');
    demo.button('Sort 200,000 rows', () => {
      void sortRowsInChunks(big, (a, b) => a.score - b.score, {
        onSortProgress: (f) =>
          (progress.textContent = `${Math.round(f * 100)}%`),
      }).then((rows) => {
        shown = rows;
        demo.refresh();
      });
    });
  },
} satisfies Example;
