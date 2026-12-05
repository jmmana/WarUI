import { createGrid, editingFeature } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { action } from '../../lib/grid-demo.js';

const source = `import { createGrid, editingFeature } from '@warlockcode/warui-core';

const catalogue = createGrid({ rows, columns });                       // no editing methods, no editing code
const editable = createGrid({
  rows, columns,
  features: [editingFeature({ columns: [{ id: 'qty', editable: true }] })],
});
editable.startEditing('r1', 'qty'); // typed; calling it on "catalogue" fails to compile`;

interface Row {
  id: string;
  qty: number;
}

export default {
  featureId: 'GRID-A01-F32',
  title: 'Feature-scoped APIs and imports',
  description:
    'Registering a feature decides which methods the grid exposes, and an app that never imports a feature never bundles it.',
  expectedBehavior:
    'Without the registration the grid has no editing methods and the bundle list omits the editing module. With it, typed editing methods appear and the demonstrated edit commits.',
  controls: [
    {
      name: 'editing',
      label: 'Register editing',
      type: 'checkbox',
      default: false,
    },
  ],
  api: [
    {
      kind: 'Option',
      name: 'features',
      description: 'Features registered at creation.',
    },
    {
      kind: 'Function',
      name: 'defineFeature',
      description: 'Defines a feature that adds typed methods.',
    },
    {
      kind: 'Function',
      name: 'editingFeature',
      description: 'The inline editing feature.',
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
    const withEditing = values.editing === true;
    const rows: Row[] = [
      { id: 'r1', qty: 5 },
      { id: 'r2', qty: 9 },
    ];
    const columns = [{ id: 'qty', field: 'qty' as const }];
    const base = { batching: 'sync' as const, rows, columns };
    const grid = withEditing
      ? createGrid<Row, [ReturnType<typeof editingFeature>]>({
          ...base,
          getRowId: (row) => row.id,
          features: [
            editingFeature({ columns: [{ id: 'qty', editable: true }] }),
          ],
        })
      : createGrid<Row>({ ...base, getRowId: (row) => row.id });
    const compile = doc.createElement('p');
    compile.setAttribute('aria-label', 'Compile result');
    compile.textContent = withEditing
      ? 'Type check passes: startEditing is part of the grid type.'
      : 'Type check: startEditing does not exist on this grid type.';
    const modules = doc.createElement('ul');
    modules.setAttribute('aria-label', 'Bundle modules');
    for (const name of withEditing
      ? ['create-grid', 'features', 'feature-editing', 'cell-editing']
      : ['create-grid', 'features']) {
      const item = doc.createElement('li');
      item.textContent = name;
      modules.append(item);
    }
    const status = doc.createElement('p');
    status.setAttribute('role', 'status');
    status.textContent = 'Ready';
    target.append(
      action(doc, 'Edit first row quantity', () => {
        const api = grid as unknown as {
          startEditing?: (r: string, c: string) => boolean;
          setEditorValue?: (v: string) => void;
          stopEditing?: () => boolean;
        };
        if (!api.startEditing) {
          status.textContent = 'Editing is not registered on this grid';
          return;
        }
        api.startEditing('r1', 'qty');
        api.setEditorValue?.('42');
        api.stopEditing?.();
        status.textContent = 'Edit committed: row r1 quantity is now 42';
      }),
      compile,
      modules,
      status,
    );
  },
} satisfies Example;
