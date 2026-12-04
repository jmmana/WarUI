import { createTreeData, type OrphanHandling } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { action } from '../../lib/grid-demo.js';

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
  controls: [
    {
      name: 'root',
      label: 'Root parent value',
      type: 'select',
      default: 'null',
      options: [
        { label: 'null', value: 'null' },
        { label: '0', value: '0' },
        { label: 'empty string', value: 'empty' },
      ],
    },
    {
      name: 'orphan',
      label: 'Orphan handling',
      type: 'select',
      default: 'asRoot',
      options: [
        { label: 'asRoot', value: 'asRoot' },
        { label: 'hide', value: 'hide' },
        { label: 'error', value: 'error' },
      ],
    },
  ],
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
  render(target, values) {
    const doc = target.ownerDocument;
    const rootValue =
      values.root === '0' ? 0 : values.root === 'empty' ? '' : null;
    let rows = employees();
    const status = doc.createElement('p');
    status.setAttribute('role', 'status');
    status.textContent = 'Orphans: none';
    const tree = createTreeData<Employee>({
      rowData: rows,
      treeDataMode: 'parentId',
      parentIdField: 'managerId',
      rootParentValue: rootValue,
      orphanHandling: values.orphan as OrphanHandling,
      defaultExpanded: true,
      onOrphanRows: (ids) => {
        status.textContent = `Orphans: ${ids.join(', ')}`;
      },
    });
    const grid = doc.createElement('div');
    const paint = () => {
      grid.setAttribute('role', 'treegrid');
      grid.setAttribute('aria-label', 'Org chart');
      const header = doc.createElement('div');
      header.setAttribute('role', 'row');
      const head = doc.createElement('div');
      head.setAttribute('role', 'columnheader');
      head.textContent = 'Employee';
      header.append(head);
      const lines = tree.getRows().map((row) => {
        const line = doc.createElement('div');
        line.setAttribute('role', 'row');
        line.setAttribute('aria-level', String(row.level));
        if (row.hasChildren)
          line.setAttribute('aria-expanded', String(row.expanded));
        const cell = doc.createElement('div');
        cell.setAttribute('role', 'gridcell');
        cell.style.paddingInlineStart = `${(row.level - 1) * 16}px`;
        cell.textContent = row.data.name;
        line.append(cell);
        return line;
      });
      grid.replaceChildren(header, ...lines);
    };
    const reload = () => {
      status.textContent = 'Orphans: none';
      tree.setRowData(rows);
      paint();
    };
    const inject = action(doc, 'Inject orphan row', () => {
      rows = [...rows, { id: 99, name: 'Orphan 99', managerId: 777 }];
      reload();
    });
    const shuffle = action(doc, 'Shuffle input order', () => {
      rows = [...rows].reverse();
      reload();
    });
    tree.onChange(paint);
    paint();
    target.append(inject, shuffle, status, grid);
  },
} satisfies Example;
