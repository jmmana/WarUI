import {
  createGrid,
  createGridCellTemplate,
  renderGridCellText,
  type GridCellTemplate,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

interface Item {
  id: number;
  status: string;
}

const source = `const render = createGridCellTemplate({ tag: 'strong', bind: { field: 'status' } });
cell.append(render(cell.ownerDocument, row));`;
export default {
  featureId: 'GRID-A29-F04',
  title: 'Declarative cell templates',
  description:
    'Bind user-entered status text to a static descriptor or component.',
  expectedBehavior:
    'Bindings stay text. String templates display a configuration error.',
  controls: [],
  api: [
    { kind: 'Method', name: 'createGridCellTemplate' },
    { kind: 'Type', name: 'GridCellTemplate' },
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
    let kind = 'descriptor';
    let payload = '<b>Review</b>';
    let bindTitle = false;
    const alert = doc.createElement('p');
    alert.setAttribute('role', 'alert');

    const makeBadge = (status: string): HTMLElement | undefined => {
      try {
        let badge: HTMLElement;
        if (kind === 'component') {
          badge = doc.createElement('strong');
          badge.setAttribute('role', 'status');
          if (bindTitle) {
            badge.title = status;
            renderGridCellText(badge, 'Review');
          } else renderGridCellText(badge, status);
        } else {
          const descriptor: GridCellTemplate =
            kind === 'string'
              ? ('<strong>{{ status }}</strong>' as unknown as GridCellTemplate)
              : {
                  tag: 'strong',
                  attrs: {
                    role: 'status',
                    ...(bindTitle && { title: { field: 'status' } }),
                  },
                  bind: bindTitle ? 'Review' : { field: 'status' },
                };
          badge = createGridCellTemplate(descriptor)(doc, { status });
        }
        alert.textContent = '';
        return badge;
      } catch (error) {
        alert.textContent =
          error instanceof Error ? error.message : 'Invalid cell template.';
        return undefined;
      }
    };

    const grid = createGrid<Item>({
      batching: 'sync',
      getRowId: (row) => String(row.id),
      defaultColDef: { sortable: true },
      rows: [{ id: 1, status: payload }],
      columns: [{ id: 'status', field: 'status', header: 'Status' }],
    });
    const demo = mountGridDemo<Item>(target, {
      grid,
      label: 'Status templates',
      height: 160,
      selection: 'single',
      editable: [],
      hideStatus: true,
      renderCell(host, row) {
        const badge = makeBadge(row.status);
        if (badge) host.append(badge);
        return true;
      },
    });
    demo.box('Template result').append(alert);
    const refresh = () => {
      grid.setRows([{ id: 1, status: payload }]);
      demo.refresh();
    };
    demo.select(
      'Template source',
      [
        ['descriptor', 'Descriptor'],
        ['component', 'Component'],
        ['string', 'String'],
      ],
      (value) => {
        kind = value;
        refresh();
      },
      kind,
    );
    const input = demo.input('Status value', {}, (value) => {
      payload = value;
      refresh();
    });
    input.value = payload;
    demo.toggle('Bind to title attribute', false, (on) => {
      bindTitle = on;
      refresh();
    });
  },
} satisfies Example;
