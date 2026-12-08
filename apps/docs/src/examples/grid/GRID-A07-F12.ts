import type { Example } from '../../lib/examples.js';
import { renderProgressCell } from '@warlockcode/warui-core';
import { mountGridDemo } from './_demo/index.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  defineWarGrid,
  renderProgressCell,
  type WarGridElement,
} from '@warlockcode/warui-core';

defineWarGrid();

const rows = Array.from({ length: 50 }, (_, i) => ({
  id: i,
  project: \`Project \${i + 1}\`,
  done: i % 7 === 3 ? null : (i * 17) % 101,
}));
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
Object.assign(warGrid, {
  label: 'Projects',
  rowData: rows,
  columns: [
    { id: 'project', field: 'project', header: 'Project', width: 180 },
    { id: 'done', field: 'done', header: 'Completion', width: 260 },
  ],
  selectionMode: 'multiple',
  viewOptions: {
    renderCell(host, row, columnId) {
      if (columnId !== 'done') return false;
      renderProgressCell(host, row.done, {
        label: \`\${row.project} completion\`,
      });
      return true;
    },
  },
});
target.append(warGrid);
`;

export default {
  featureId: 'GRID-A07-F12',
  title: 'Progress column type',
  description:
    "`type: 'progress'` renders a value as a horizontal bar with an optional label. It supports configurable min and max, thresholds that change the bar color, and an indeterminate state for null.",
  expectedBehavior:
    'Completion renders as a bar with a label; the color follows the thresholds and projects without a value show an indeterminate bar.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'type',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: "'progress'",
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'min',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'max',
      description: 'Specified surface; shown here with the headless kit.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const rows = Array.from({ length: 50 }, (_, i) => ({
      id: i,
      project: `Project ${i + 1}`,
      done: i % 7 === 3 ? null : (i * 17) % 101,
    }));
    mountGridDemo(target, {
      label: 'Projects',
      data: rows,
      columns: [
        { id: 'project', field: 'project', header: 'Project', width: 180 },
        { id: 'done', field: 'done', header: 'Completion', width: 260 },
      ],
      renderCell(host, row, columnId) {
        if (columnId !== 'done') return false;
        renderProgressCell(host, row.done, {
          label: `${row.project} completion`,
        });
        return true;
      },
    });
  },
} satisfies Example;
