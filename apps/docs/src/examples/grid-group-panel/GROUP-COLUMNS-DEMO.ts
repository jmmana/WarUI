import { createGrid } from '@warlockcode/warui-core';
import { WarGridGroupPanel } from '@warlockcode/warui';
import type { Example } from '../../lib/examples.js';

const rows = [
  { id: '1', priority: 'High', assignee: 'Lee', status: 'Open' },
  { id: '2', priority: 'Low', assignee: 'Lee', status: 'Closed' },
  { id: '3', priority: 'High', assignee: 'Sam', status: 'Open' },
];
const source = `const grid = createGrid({ rows, columns, grouping: { groupBy: [], panel: { visible: true } } });
document.querySelector('war-grid-group-panel').grid = grid;
grid.on('groupingChanged', ({ groupBy }) => console.log(groupBy));`;

const example: Example = {
  featureId: 'GRID-GROUP-PANEL-COLUMNS-DEMO',
  title: 'Choose the grouping levels',
  description:
    "The panel edits the grouping of a headless grid. For server rendering, or a first paint with no flash, import '@warlockcode/warui/components/grid-group-panel/full.js'.",
  expectedBehavior:
    'Activate or drag a column to group by it. Ctrl with the arrow keys reorders a chip and Delete removes it. Status cannot be grouped while its box is checked.',
  element: 'war-grid-group-panel',
  status: 'stable',
  controls: [
    { name: 'visible', label: 'Show the panel', type: 'checkbox', default: true },
    { name: 'placeholder', label: 'Placeholder', type: 'text', default: 'Drag a column here' },
    { name: 'fixed', label: 'Status is not groupable', type: 'checkbox', default: true },
  ],
  api: [
    { kind: 'Property', name: 'grid', description: 'The grid whose grouping the panel shows and edits.' },
    {
      kind: 'Grid option',
      name: 'grouping.panel',
      description: '`visible` shows the panel; `placeholderText` is the text of the empty toolbar.',
    },
    { kind: 'Grid option', name: 'columns[].groupable', description: '`false` keeps a column out of the grouping.' },
  ],
  sources: {
    html: `<war-grid-group-panel></war-grid-group-panel>
<script type="module">
import '@warlockcode/warui';
${source}
</script>`,
    react: `import { WarGridGroupPanel } from '@warlockcode/warui-react';
<WarGridGroupPanel grid={grid} />`,
    angular: `import { WarGridGroupPanel } from '@warlockcode/warui-angular';
<war-grid-group-panel-angular [grid]="grid" />`,
    vue: `import { WarGridGroupPanel } from '@warlockcode/warui-vue';
<WarGridGroupPanel :grid="grid" />`,
    // The grid engine lives in the browser, so Blazor assigns it from JavaScript.
    blazor: source,
  },
  render(target, values) {
    const grid = createGrid({
      rows,
      getRowId: (row) => row.id,
      columns: [
        { id: 'priority', field: 'priority' },
        { id: 'assignee', field: 'assignee' },
        { id: 'status', field: 'status', groupable: values.fixed !== true },
      ],
      grouping: {
        groupBy: [],
        panel: { visible: values.visible !== false, placeholderText: String(values.placeholder) },
      },
    });
    const panel = new WarGridGroupPanel();
    panel.grid = grid;
    const result = document.createElement('p');
    result.textContent = 'Grouped by: nothing';
    grid.on('groupingChanged', ({ groupBy }) => {
      result.textContent = `Grouped by: ${groupBy.join(', ') || 'nothing'}`;
    });
    target.replaceChildren(panel, result);
  },
};

export default example;
