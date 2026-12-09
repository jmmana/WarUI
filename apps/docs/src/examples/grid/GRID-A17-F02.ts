import {
  createGrid,
  createTreeData,
  type OrphanHandling,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';
import { markTreeRow } from './_demo/cells.js';

const source = `const tree = createTreeData({
  rowData,
  treeDataMode: 'parentId',
  idField: 'id',
  parentIdField: 'managerId',
  rootParentValue: null,
  orphanHandling: 'asRoot',
  onOrphanRows: (ids) => announce(ids),
});`;

type Employee = { id: number; name: string; managerId: number | null };

const employees = (): Employee[] =>
  Array.from({ length: 60 }, (_, i) => ({
    id: i + 1,
    name: `Employee ${i + 1}`,
    managerId: i === 0 ? null : Math.floor((i - 1) / 3) + 1,
  }));

export default {
  featureId: 'GRID-A17-F02',
  title: 'Tree data from a flat parent-id source',
  description: 'Build an org chart from a flat employee table with managerId.',
  expectedBehavior:
    'The hierarchy is correct for any input order. An injected orphan becomes a root, is hidden, or is reported, depending on the handling mode.',
  controls: [],
  api: [
    { kind: 'Method', name: 'createTreeData' },
    { kind: 'Property', name: 'treeDataMode', type: "'parentId'" },
    { kind: 'Property', name: 'parentIdField', type: 'string' },
    {
      kind: 'Property',
      name: 'rootParentValue',
      type: 'string | number | null',
    },
    { kind: 'Property', name: 'orphanHandling', type: 'OrphanHandling' },
    { kind: 'Event', name: 'onOrphanRows' },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: source,
  },

  render(target) {
    type Line = {
      id: string;
      name: string;
      level: number;
      hasChildren: boolean;
      expanded: boolean;
    };
    let rootValue: null | number | string = null;
    let orphan: OrphanHandling = 'asRoot';
    let rows = employees();
    let report: (text: string) => void = () => undefined;
    const build = () =>
      createTreeData<Employee>({
        rowData: rows,
        treeDataMode: 'parentId',
        parentIdField: 'managerId',
        rootParentValue: rootValue,
        orphanHandling: orphan,
        defaultExpanded: true,
        onOrphanRows: (ids) => report(`Orphans: ${ids.join(', ')}`),
      });
    const view = createGrid<Line>({
      batching: 'sync',
      rows: [],
      getRowId: (row) => row.id,
      columns: [{ id: 'name', field: 'name', header: 'Employee', width: 320 }],
    });
    const demo = mountGridDemo<Line>(target, {
      grid: view,
      label: 'Org chart',
      selection: 'none',
      editable: [],
      renderCell: (host, line) => {
        markTreeRow(host, {
          'aria-level': line.level,
          'aria-expanded': line.hasChildren ? line.expanded : undefined,
        });
        host.style.paddingInlineStart = `${(line.level - 1) * 16}px`;
        host.textContent = line.name;
      },
    });
    demo.view.gridElement.setAttribute('role', 'treegrid');
    const status = demo.output('Orphan report', 'Orphans: none', 'Orphans');
    report = (text) => {
      status.value = text;
    };
    let tree: ReturnType<typeof build> | undefined;
    const paint = () => {
      view.setRows(
        (tree?.getRows() ?? []).map((row) => ({
          id: String(row.id),
          name: row.data.name,
          level: row.level,
          hasChildren: row.hasChildren,
          expanded: row.expanded,
        })),
      );
      demo.refresh();
    };
    const rebuild = () => {
      status.value = 'Orphans: none';
      try {
        tree = build();
        tree.onChange(paint);
        paint();
      } catch (error) {
        status.value = error instanceof Error ? error.message : String(error);
      }
    };
    const reload = () => {
      status.value = 'Orphans: none';
      try {
        tree?.setRowData(rows);
        paint();
      } catch (error) {
        status.value = error instanceof Error ? error.message : String(error);
      }
    };
    demo.select(
      'Root parent value',
      [
        ['null', 'null'],
        ['0', '0'],
        ['empty', 'empty string'],
      ],
      (value) => {
        rootValue = value === '0' ? 0 : value === 'empty' ? '' : null;
        rebuild();
      },
    );
    demo.select(
      'Orphan handling',
      [
        ['asRoot', 'asRoot'],
        ['hide', 'hide'],
        ['error', 'error'],
      ],
      (value) => {
        orphan = value as OrphanHandling;
        rebuild();
      },
    );
    demo.button('Inject orphan row', () => {
      if (!rows.some((row) => row.id === 99))
        rows = [...rows, { id: 99, name: 'Orphan 99', managerId: 777 }];
      reload();
      const index = view
        .getVisibleRows()
        .findIndex((line) => line.name === 'Orphan 99');
      if (index >= 0) demo.view.scrollToRow(index);
    });
    demo.button('Shuffle input order', () => {
      rows = [...rows].reverse();
      reload();
    });
    rebuild();
  },
} satisfies Example;
