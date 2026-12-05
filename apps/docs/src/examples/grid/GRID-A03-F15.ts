import {
  createGrid,
  createRowNodeUpdates,
  createValueSetters,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

interface Customer {
  id: string;
  name: string;
  status: string;
}

const make = <K extends keyof HTMLElementTagNameMap>(
  doc: Document,
  tag: K,
  text = '',
  label?: string,
) => {
  const el = doc.createElement(tag);
  if (text) el.textContent = text;
  if (label) el.setAttribute('aria-label', label);
  return el;
};
const status = (doc: Document, label: string) => {
  const p = make(doc, 'p', '', label);
  p.setAttribute('role', 'status');
  return p;
};
const btn = (doc: Document, label: string, run: () => void) => {
  const b = make(doc, 'button', label);
  b.type = 'button';
  b.addEventListener('click', run);
  return b;
};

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
    const doc = target.ownerDocument;
    const grid = createGrid<Customer>({
      batching: 'sync',
      development: false,
      rows: Array.from({ length: 30 }, (_, i) => ({
        id: `c${i + 1}`,
        name: `Customer ${i + 1}`,
        status: 'new',
      })),
      columns: [
        { id: 'name', field: 'name' },
        { id: 'status', field: 'status' },
      ],
      getRowId: (r) => r.id,
    });
    const events: string[] = [];
    const log = status(doc, 'Event log');
    const push = (text: string) => {
      events.push(text);
      log.textContent = events.join(' | ');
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
    const row = status(doc, 'Row');
    const show = () => {
      const node = grid.getRowNode(String(values['id']));
      row.textContent = node
        ? `${node.id}: ${node.data.name} / ${node.data.status}`
        : 'Unknown row';
    };
    const act = (run: (id: string) => void) => () => {
      const id = String(values['id']);
      if (nodes.getRowNode(id)) run(id);
      show();
    };
    target.append(
      btn(
        doc,
        'setData (replace)',
        act((id) => {
          const old = grid.getRowNode(id)?.data;
          if (old)
            nodes
              .getRowNode(id)
              ?.setData({ ...old, name: 'Replaced', status: 'replaced' });
        }),
      ),
      btn(
        doc,
        'setDataValue (status)',
        act((id) => {
          nodes.getRowNode(id)?.setDataValue('status', 'active');
        }),
      ),
      btn(
        doc,
        'updateData (silent)',
        act((id) => {
          nodes.getRowNode(id)?.updateData({ status: 'silent' });
        }),
      ),
      row,
      log,
    );
    show();
  },
} satisfies Example;
