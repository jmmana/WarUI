import {
  createGrid,
  createGridHtmlRenderer,
  createGridHtmlSanitizer,
  type GridCellRenderMode,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

interface Description {
  id: number;
  description: string;
}

const source = `const render = createGridHtmlRenderer({ sanitizer: createGridHtmlSanitizer() });
render(cell, description, 'html');`;
const descriptions = [
  '<strong>New release</strong> with <em>updated examples</em>.',
  '<strong title="Product" onclick="">Catalog</strong><script>0</script>',
  '<span>Documentation</span><iframe></iframe>',
];
export default {
  featureId: 'GRID-A29-F03',
  title: 'Opt-in sanitized markup',
  description: 'Render allowed semantic tags in a rich description column.',
  expectedBehavior:
    'Markup renders only after sanitization. Without a sanitizer the cell shows literal text.',
  controls: [],
  api: [
    { kind: 'Method', name: 'createGridHtmlRenderer' },
    { kind: 'Method', name: 'createGridHtmlSanitizer' },
    { kind: 'Property', name: 'onSanitized' },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: source,
  },
  render(target) {
    let mode: GridCellRenderMode = 'html';
    let sanitizer = 'built-in';
    let strong = true;
    let em = true;
    const removed = new Map<number, { nodes: number; attributes: number }>();
    let status: HTMLOutputElement;

    const makeRenderer = () => {
      const factory =
        sanitizer === 'none'
          ? undefined
          : createGridHtmlSanitizer({
              allowedTags:
                sanitizer === 'custom'
                  ? []
                  : [
                      'span',
                      ...(strong ? ['strong'] : []),
                      ...(em ? ['em'] : []),
                    ],
            });
      let rowId = 0;
      const render = createGridHtmlRenderer({
        ...(factory && { sanitizer: factory }),
        onSanitized(result) {
          removed.set(rowId, {
            nodes: result.removedNodes,
            attributes: result.removedAttributes,
          });
          let nodes = 0;
          let attributes = 0;
          for (const entry of removed.values()) {
            nodes += entry.nodes;
            attributes += entry.attributes;
          }
          status.value = `Removed ${nodes} elements and ${attributes} attributes`;
        },
        onWarning(message) {
          status.value = message;
        },
      });
      return (cell: HTMLElement, row: Description) => {
        rowId = row.id;
        render(cell, row.description, mode);
      };
    };
    let draw = (cell: HTMLElement, row: Description) => {
      cell.textContent = row.description;
    };

    const grid = createGrid<Description>({
      batching: 'sync',
      getRowId: (row) => String(row.id),
      defaultColDef: { sortable: true },
      rows: descriptions.map((description, id) => ({ id, description })),
      columns: [
        { id: 'description', field: 'description', header: 'Description' },
      ],
    });
    const demo = mountGridDemo<Description>(target, {
      grid,
      label: 'Product descriptions',
      height: 240,
      selection: 'single',
      editable: [],
      hideStatus: true,
      renderCell(host, row) {
        draw(host, row);
        return true;
      },
    });
    status = demo.output('Sanitizer status', '', 'Sanitizer');
    const original = demo.code('Original markup', descriptions.join('\n'));
    const apply = () => {
      removed.clear();
      status.value = '';
      draw = makeRenderer();
      demo.refresh();
    };
    demo.select(
      'Render mode',
      [
        ['text', 'Text'],
        ['html', 'HTML'],
      ],
      (value) => {
        mode = value as GridCellRenderMode;
        apply();
      },
      mode,
    );
    const sanitizerSelect = demo.select(
      'Sanitizer',
      [
        ['built-in', 'Built-in'],
        ['custom', 'Custom text-only'],
        ['none', 'None'],
      ],
      (value) => {
        sanitizer = value;
        apply();
      },
      sanitizer,
    );
    sanitizerSelect.setAttribute('aria-label', 'Sanitizer');
    demo.toggle('Allow strong', true, (on) => {
      strong = on;
      apply();
    });
    demo.toggle('Allow emphasis', true, (on) => {
      em = on;
      apply();
    });
    demo.toggle('Show original markup', false, (on) => {
      original.parentElement!.hidden = !on;
    });
    original.parentElement!.hidden = true;
    apply();
  },
} satisfies Example;
