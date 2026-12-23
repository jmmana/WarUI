import { createGrid, type GridRowGroup } from '@warlockcode/warui-core';
import { WarGridGroupPanel } from '@warlockcode/warui';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

interface Line {
  id: string;
  depth: number;
  label: string;
}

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
  controls: [],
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
    react: `import { WarGridGroupPanel } from '@warlockcode/warui-react';
<WarGridGroupPanel grid={grid} />`,
    angular: `import { WarGridGroupPanel } from '@warlockcode/warui-angular';
<war-grid-group-panel-angular [grid]="grid" />`,
    vue: `import { WarGridGroupPanel } from '@warlockcode/warui-vue';
<WarGridGroupPanel :grid="grid" />`,
    // The grid engine lives in the browser, so Blazor assigns it from JavaScript.
    blazor: source,
  },
  render(target) {
    let visible = true;
    let placeholder = 'Drag ticket columns here';
    let disable = true;
    let engine: ReturnType<typeof makeEngine> | undefined;
    let panel: WarGridGroupPanel | undefined;
    let unsubscribe: (() => void) | undefined;

    function makeEngine() {
      return createGrid({
        rows,
        getRowId: (row) => row.id,
        batching: 'sync',
        columns: [
          { id: 'Priority', field: 'priority' },
          { id: 'Assignee', field: 'assignee' },
          { id: 'Status', field: 'status', groupable: !disable },
        ],
        grouping: {
          groupBy: [],
          panel: { visible, placeholderText: placeholder },
        },
      });
    }
    const flatten = (): Line[] => {
      if (!engine) return [];
      const out: Line[] = [];
      const walk = (
        groups: readonly GridRowGroup<(typeof rows)[number]>[],
        depth: number,
        path: string,
      ) => {
        for (const group of groups) {
          const id = `${path}/${String(group.key)}`;
          out.push({
            id,
            depth,
            label: `${String(group.key)} (${group.childCount})`,
          });
          if (group.children) walk(group.children, depth + 1, id);
        }
      };
      const groups = engine.getGroupedRows();
      if (groups.length) walk(groups, 0, '');
      else
        for (const row of engine.getVisibleRows())
          out.push({
            id: row.id,
            depth: 0,
            label: `Ticket ${row.id}: ${row.priority} \u00b7 ${row.assignee} \u00b7 ${row.status}`,
          });
      return out;
    };

    const display = createGrid<Line>({
      batching: 'sync',
      getRowId: (row) => row.id,
      rows: [],
      columns: [
        { id: 'label', field: 'label', header: 'Ticket groups', width: 420 },
      ],
    });
    const demo = mountGridDemo<Line>(target, {
      grid: display,
      label: 'Ticket groups',
      height: 260,
      selection: 'none',
      editable: [],
      hideStatus: true,
      renderCell(cell, row) {
        const owner = cell.parentElement;
        if (owner) owner.style.paddingInlineStart = `${row.depth * 16 + 10}px`;
        cell.textContent = row.label;
        return true;
      },
    });
    const log = demo.log('Grouping events', 'Grouping log');
    const panelBox = demo.box('Group panel');

    const rebuild = () => {
      unsubscribe?.();
      panel?.remove();
      engine?.dispose();
      engine = makeEngine();
      panel = new WarGridGroupPanel();
      panel.grid = engine;
      panelBox.append(panel);
      unsubscribe = engine.on('groupingChanged', ({ groupBy }) => {
        log.add(JSON.stringify(groupBy));
        sync();
      });
      log.clear();
      sync();
    };
    const sync = () => {
      display.setRows(flatten());
      demo.refresh();
    };

    demo.toggle('Show group panel', visible, (on) => {
      visible = on;
      rebuild();
    });
    const input = demo.input('Group placeholder', {}, (text) => {
      placeholder = text;
      rebuild();
    });
    input.value = placeholder;
    demo.toggle('Make Status non-groupable', disable, (on) => {
      disable = on;
      rebuild();
    });
    rebuild();
  },
} satisfies Example;
