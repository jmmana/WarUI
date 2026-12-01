import { createGrid, type GridRowGroup } from '@warlockcode/warui-core';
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

export default {
  featureId: 'GRID-A16-F03',
  title: 'Group tickets by dragging columns',
  description: 'Add and reorder grouping levels in a toolbar.',
  expectedBehavior:
    'Drag a column into the toolbar or activate its action. Reorder chips with Ctrl and the arrow keys, or remove them with Delete.',
  controls: [
    {
      name: 'visible',
      label: 'Show group panel',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'placeholder',
      label: 'Group placeholder',
      type: 'text',
      default: 'Drag ticket columns here',
    },
    {
      name: 'disable',
      label: 'Make Status non-groupable',
      type: 'checkbox',
      default: true,
    },
  ],
  api: [
    {
      kind: 'Property',
      name: 'grouping.panel',
      description: 'Set visibility and empty toolbar placeholder text.',
    },
    {
      kind: 'Event',
      name: 'groupingChanged',
      description: 'Provides the previous and committed grouping levels.',
    },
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
    const grid = createGrid({
      rows,
      getRowId: (row) => row.id,
      batching: 'sync',
      columns: [
        { id: 'Priority', field: 'priority' },
        { id: 'Assignee', field: 'assignee' },
        { id: 'Status', field: 'status', groupable: !values.disable },
      ],
      grouping: {
        groupBy: [],
        panel: {
          visible: Boolean(values.visible),
          placeholderText: String(values.placeholder),
        },
      },
    });
    const panel = new WarGridGroupPanel();
    panel.grid = grid;
    const summary = doc.createElement('ul');
    summary.setAttribute('aria-label', 'Ticket groups');
    const log = doc.createElement('ol');
    log.setAttribute('role', 'log');
    log.setAttribute('aria-label', 'Grouping events');
    function groupItem(
      group: GridRowGroup<(typeof rows)[number]>,
    ): HTMLLIElement {
      const li = doc.createElement('li');
      li.textContent = `${String(group.key)} (${group.childCount})`;
      if (group.children) {
        const children = doc.createElement('ul');
        children.append(...group.children.map(groupItem));
        li.append(children);
      }
      return li;
    }
    function renderGroups() {
      const groups = grid.getGroupedRows();
      const items = groups.length
        ? groups.map(groupItem)
        : grid.getVisibleRows().map((row) => {
            const li = doc.createElement('li');
            li.textContent = `Ticket ${row.id}: ${row.priority} · ${row.assignee} · ${row.status}`;
            return li;
          });
      summary.replaceChildren(...items);
    }
    grid.on('groupingChanged', ({ groupBy }) => {
      const line = doc.createElement('li');
      line.textContent = JSON.stringify(groupBy);
      log.append(line);
      renderGroups();
    });
    renderGroups();
    target.append(panel, summary, log);
  },
} satisfies Example;
