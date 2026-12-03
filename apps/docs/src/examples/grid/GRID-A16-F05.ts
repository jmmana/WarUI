import {
  createGrid,
  type GridGroupPath,
  type GridRowGroup,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

const rows = [
  { id: '1', status: 'Active', owner: 'Ari', title: 'Billing dashboard' },
  { id: '2', status: 'Active', owner: 'Lee', title: 'Renewal workflow' },
  { id: '3', status: 'Finished', owner: 'Lee', title: 'Support intake' },
];
const source = `const grid = createGrid({ rows, columns, grouping: { groupBy: ['status', 'owner'], defaultExpanded: 1 } });
grid.expandGroup(['Active', 'Ari']);
grid.collapseGroup(['Active']);`;

export default {
  featureId: 'GRID-A16-F05',
  title: 'Expand and collapse project groups',
  description:
    'Control which grouping levels are open by default and toggle individual groups.',
  expectedBehavior:
    'A chevron or keyboard action toggles a group. The selected default resets the example expansion.',
  controls: [
    {
      name: 'default',
      label: 'Default expanded',
      type: 'select',
      default: '1',
      options: [
        { value: 'none', label: 'None' },
        { value: '1', label: 'Level 1' },
        { value: 'all', label: 'All' },
      ],
    },
    {
      name: 'doubleClick',
      label: 'Double-click to toggle group',
      type: 'checkbox',
      default: false,
    },
  ],
  api: [
    {
      kind: 'Property',
      name: 'grouping.defaultExpanded',
      type: 'boolean | number',
      description:
        'Opens all groups, no groups, or a fixed number of levels initially.',
    },
    {
      kind: 'Method',
      name: 'expandGroup(path) / collapseGroup(path)',
      description:
        'Expands a path and its ancestors, or collapses the specified path.',
    },
    {
      kind: 'Method',
      name: 'isGroupExpanded(path)',
      description: 'Reports the expansion state of an existing group.',
    },
    {
      kind: 'Event',
      name: 'groupExpandedChanged',
      description: 'Reports the changed path and its new expansion state.',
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
    const host = doc.createElement('div');
    host.setAttribute('role', 'treegrid');
    host.setAttribute('aria-label', 'Projects by status and owner');
    host.style.cssText = 'max-height:14rem;overflow:auto';
    target.append(host);
    const api = createGrid({
      rows,
      columns: [
        { id: 'status', field: 'status' },
        { id: 'owner', field: 'owner' },
      ],
      getRowId: (row) => row.id,
      batching: 'sync',
      grouping: {
        groupBy: ['status', 'owner'],
        defaultExpanded:
          values.default === 'all' ? true : values.default === '1' ? 1 : false,
      },
    });
    const controls = new Map<string, HTMLElement>();
    const identifier = (path: GridGroupPath) => JSON.stringify(path);
    function focus(path: GridGroupPath) {
      controls.get(identifier(path))?.focus({ preventScroll: true });
    }
    function makeRow(depth: number) {
      const row = doc.createElement('div');
      row.setAttribute('role', 'row');
      row.setAttribute('aria-level', String(depth));
      const cell = doc.createElement('div');
      cell.setAttribute('role', 'gridcell');
      cell.style.paddingInlineStart = `${(depth - 1) * 16}px`;
      row.append(cell);
      host.append(row);
      return { row, cell };
    }
    function renderGroups(
      groups: readonly GridRowGroup<(typeof rows)[number]>[],
      parent: GridGroupPath,
    ) {
      for (const group of groups) {
        const path = [...parent, group.key];
        const expanded = api.isGroupExpanded(path);
        const { row, cell } = makeRow(path.length);
        row.setAttribute('aria-expanded', String(expanded));
        const button = doc.createElement('button');
        const name = String(group.key);
        button.type = 'button';
        button.textContent = expanded ? '▾' : '▸';
        button.setAttribute(
          'aria-label',
          `${expanded ? 'Collapse' : 'Expand'} ${name}`,
        );
        const toggle = () => {
          if (expanded) api.collapseGroup(path);
          else api.expandGroup(path);
          focus(path);
        };
        button.onclick = toggle;
        if (values.doubleClick)
          row.ondblclick = (event) => {
            if (event.target !== button) toggle();
          };
        button.onkeydown = (event) => {
          if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
          event.preventDefault();
          if (event.key === 'ArrowRight') {
            if (!expanded) toggle();
            else if (group.children?.length)
              focus([...path, group.children[0]?.key]);
            else
              controls.get(identifier([...path, group.rows[0]?.id]))?.focus();
          } else if (expanded) toggle();
          else focus(parent);
        };
        controls.set(identifier(path), button);
        cell.append(
          button,
          doc.createTextNode(` ${name} (${group.childCount})`),
        );
        if (!expanded) continue;
        if (group.children) renderGroups(group.children, path);
        else
          for (const project of group.rows) {
            const leaf = makeRow(path.length + 1);
            leaf.cell.textContent = project.title;
            leaf.cell.tabIndex = -1;
            leaf.cell.onkeydown = (event) => {
              if (event.key === 'ArrowLeft') focus(path);
            };
            controls.set(identifier([...path, project.id]), leaf.cell);
          }
      }
    }
    function update() {
      const scrollTop = host.scrollTop;
      controls.clear();
      host.replaceChildren();
      renderGroups(api.getGroupedRows(), []);
      host.scrollTop = scrollTop;
    }
    api.on('groupExpandedChanged', update);
    update();
  },
} satisfies Example;
