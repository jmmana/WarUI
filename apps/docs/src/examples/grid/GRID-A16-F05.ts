import {
  createGrid,
  type GridGroupPath,
  type GridRowGroup,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';
import { markTreeRow, positionOf, treeToggle } from './_demo/cells.js';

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
  controls: [],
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

  render(target) {
    const doc = target.ownerDocument;
    type Node = {
      id: string;
      label: string;
      level: number;
      path: GridGroupPath;
      parent: GridGroupPath;
      group?: GridRowGroup<(typeof rows)[number]>;
      expanded: boolean;
    };
    let defaultExpanded: boolean | number = 1;
    let doubleClick = false;
    const build = () =>
      createGrid({
        rows,
        columns: [
          { id: 'status', field: 'status' },
          { id: 'owner', field: 'owner' },
        ],
        getRowId: (row) => row.id,
        batching: 'sync',
        grouping: { groupBy: ['status', 'owner'], defaultExpanded },
      });
    let api = build();
    let nodes: Node[] = [];
    const flatten = () => {
      nodes = [];
      const walk = (
        groups: readonly GridRowGroup<(typeof rows)[number]>[],
        parent: GridGroupPath,
      ) => {
        for (const group of groups) {
          const path = [...parent, group.key];
          const expanded = api.isGroupExpanded(path);
          nodes.push({
            id: JSON.stringify(path),
            label: `${String(group.key)} (${group.childCount})`,
            level: path.length,
            path,
            parent,
            group,
            expanded,
          });
          if (!expanded) continue;
          if (group.children) walk(group.children, path);
          else
            for (const project of group.rows)
              nodes.push({
                id: JSON.stringify([...path, project.id]),
                label: project.title,
                level: path.length + 1,
                path: [...path, project.id],
                parent: path,
                expanded: false,
              });
        }
      };
      walk(api.getGroupedRows(), []);
      return nodes;
    };
    const view = createGrid<Node>({
      batching: 'sync',
      rows: flatten(),
      getRowId: (row) => row.id,
      columns: [{ id: 'label', field: 'label', header: 'Project', width: 320 }],
    });
    const cellAtPath = (path: GridGroupPath) => {
      const index = nodes.findIndex((n) => n.id === JSON.stringify(path));
      return demo.view.gridElement.querySelector<HTMLElement>(
        `[data-row="${index}"] [data-col="0"]`,
      );
    };
    const focus = (path: GridGroupPath) => {
      const cell = cellAtPath(path);
      (cell?.querySelector('button') ?? cell)?.focus({ preventScroll: true });
    };
    const toggle = (node: Node) => {
      if (node.expanded) api.collapseGroup(node.path);
      else api.expandGroup(node.path);
      view.setRows(flatten());
      // After the grid redraws, keep the keyboard on the same group.
      queueMicrotask(() => focus(node.path));
    };
    const demo = mountGridDemo<Node>(target, {
      grid: view,
      label: 'Projects by status and owner',
      height: 280,
      selection: 'none',
      editable: [],
      renderCell: (host, node) => {
        markTreeRow(host, {
          'aria-level': node.level,
          'aria-expanded': node.group ? node.expanded : undefined,
        });
        host.style.paddingInlineStart = `${(node.level - 1) * 16}px`;
        if (node.group) {
          const name = String(node.group.key);
          host.append(
            treeToggle(
              doc,
              `${node.expanded ? 'Collapse' : 'Expand'} ${name}`,
              node.expanded,
              () => toggle(node),
              (event) => {
                if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft')
                  return;
                event.preventDefault();
                if (event.key === 'ArrowRight') {
                  if (!node.expanded) toggle(node);
                  else
                    focus([
                      ...node.path,
                      node.group?.children?.[0]?.key ?? node.group?.rows[0]?.id,
                    ]);
                } else if (node.expanded) toggle(node);
                else focus(node.parent);
              },
            ),
            ' ',
          );
        }
        host.append(node.label);
      },
    });
    const grid = demo.view.gridElement;
    grid.setAttribute('role', 'treegrid');
    grid.addEventListener(
      'keydown',
      (event) => {
        if (event.key !== 'ArrowLeft') return;
        const at = positionOf(event.target);
        const node = at && nodes[at.rowIndex];
        if (!node || node.group || event.target !== at.el) return;
        event.preventDefault();
        event.stopPropagation();
        focus(node.parent);
      },
      true,
    );
    grid.addEventListener(
      'dblclick',
      (event) => {
        const at = positionOf(event.target);
        const node = at && nodes[at.rowIndex];
        if (
          doubleClick &&
          node?.group &&
          !(event.target as Element).closest('button')
        )
          toggle(node);
      },
      true,
    );
    demo.select(
      'Default expanded',
      [
        ['none', 'None'],
        ['1', 'Level 1'],
        ['all', 'All'],
      ],
      (value) => {
        defaultExpanded = value === 'all' ? true : value === '1' ? 1 : false;
        api.dispose();
        api = build();
        view.setRows(flatten());
      },
      '1',
    );
    demo.toggle('Double-click to toggle group', false, (on) => {
      doubleClick = on;
    });
  },
} satisfies Example;
