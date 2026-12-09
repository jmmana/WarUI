import {
  createGrid,
  createRowNodeUpdates,
  createValueSetters,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

interface Customer {
  id: string;
  name: string;
  status: string;
}

const source = `const nodes = createRowNodeUpdates(grid, { getRowId: (r) => r.id, setters, onRowDataChanged: log });
const node = nodes.getRowNode('c3');
node.setDataValue('status', 'active');`;

export default {
  featureId: 'GRID-A03-F15',
  title: 'Row node update API',
  description:
    'Rows are updated through their node with setData, setDataValue and updateData.',
  expectedBehavior:
    'setData refreshes the whole row and fires a row event. setDataValue updates one cell and fires a cell event with source api. updateData refreshes silently.',
  controls: [{ name: 'id', label: 'Customer id', type: 'text', default: 'c3' }],
  api: [
    {
      kind: 'Method',
      name: 'rowNode.setData',
      description: 'Replaces the row object.',
    },
    {
      kind: 'Method',
      name: 'rowNode.setDataValue',
      description: 'Runs parser and setter, source api.',
    },
    {
      kind: 'Method',
      name: 'rowNode.updateData',
      description: 'Merges fields without edit events.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target, values) {
    const grid = createGrid<Customer>({
      batching: 'sync',
      development: false,
      rows: Array.from({ length: 500 }, (_, i) => ({
        id: `c${i + 1}`,
        name: `Customer ${i + 1}`,
        status: 'new',
      })),
      columns: [
        { id: 'name', field: 'name', header: 'Name', width: 220 },
        { id: 'status', field: 'status', header: 'Status', width: 160 },
      ],
      getRowId: (r) => r.id,
      defaultColDef: { sortable: true },
    });
    const demo = mountGridDemo(target, {
      grid,
      label: 'Customers',
      selection: 'none',
      editable: [],
      height: 300,
    });
    const events: string[] = [];
    const log = demo.output('Event log', '', 'Events');
    const push = (text: string) => {
      events.push(text);
      log.value = events.join(' | ');
    };
    const setters = createValueSetters(grid, {
      columns: [{ id: 'status', field: 'status' }],
      onCellValueChanged: (e) => push(`cell ${e.rowId}.${e.colId} ${e.source}`),
    });
    const nodes = createRowNodeUpdates(grid, {
      getRowId: (r) => r.id,
      setters,
      onRowDataChanged: (e) => push(`row ${e.rowId} ${e.kind}`),
      onWarning: () => undefined,
    });
    const row = demo.output('Row', '', 'Row');
    const show = () => {
      const node = grid.getRowNode(String(values['id']));
      row.value = node
        ? `${node.id}: ${node.data.name} / ${node.data.status}`
        : 'Unknown row';
      demo.refresh();
    };
    const act = (run: (id: string) => void) => () => {
      const id = String(values['id']);
      if (nodes.getRowNode(id)) run(id);
      show();
    };
    demo.button(
      'setData (replace)',
      act((id) => {
        const old = grid.getRowNode(id)?.data;
        if (old)
          nodes
            .getRowNode(id)
            ?.setData({ ...old, name: 'Replaced', status: 'replaced' });
      }),
    );
    demo.button(
      'setDataValue (status)',
      act((id) => {
        nodes.getRowNode(id)?.setDataValue('status', 'active');
      }),
    );
    demo.button(
      'updateData (silent)',
      act((id) => {
        nodes.getRowNode(id)?.updateData({ status: 'silent' });
      }),
    );
    show();
  },
} satisfies Example;
