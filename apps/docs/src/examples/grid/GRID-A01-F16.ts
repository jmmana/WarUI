import { createSelectionEngine } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { action } from '../../lib/grid-demo.js';

const source = `const selection = createSelectionEngine({ mode: 'multi' });
selection.on(({ added, removed }) => log(added, removed));
selection.selectAll();            // { inclusive: false, except: [] }
selection.deselectRows(['42']);   // { inclusive: false, except: ['42'] }
selection.getCount(100_000);      // 99999`;

const TOTAL = 100_000;
const WINDOW = 10;

export default {
  featureId: 'GRID-A01-F16',
  title: 'Selection engine boundary',
  description:
    'A selection engine keyed by row id with a select-all-matching mode that stores exclusions, not rows.',
  expectedBehavior:
    'Select all shows inclusive:false with an empty exclusion list. Clicking a row excludes it. A filter ends select-all; sorting keeps it.',
  controls: [
    {
      name: 'mode',
      label: 'Selection mode',
      type: 'select',
      default: 'multi',
      options: [
        { value: 'single', label: 'Single' },
        { value: 'multi', label: 'Multi' },
        { value: 'range', label: 'Range' },
      ],
    },
  ],
  api: [
    {
      kind: 'Function',
      name: 'createSelectionEngine',
      description: 'Creates a headless selection engine.',
    },
    { kind: 'Method', name: 'selectRows', description: 'Selects rows by id.' },
    {
      kind: 'Method',
      name: 'deselectRows',
      description: 'Deselects rows by id.',
    },
    {
      kind: 'Method',
      name: 'selectAll',
      description:
        'Selects every row matching the query without enumerating rows.',
    },
    {
      kind: 'Method',
      name: 'getSelection',
      description: 'Returns the SelectionState.',
    },
    {
      kind: 'Event',
      name: 'selection:changed',
      description: 'Fires once per batch with added and removed ids.',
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
    const mode = String(values.mode ?? 'multi') as 'single' | 'multi' | 'range';
    const selection = createSelectionEngine({ mode });
    let filter = '';
    let anchor = '';
    const ids = () =>
      Array.from({ length: TOTAL }, (_, i) => String(i + 1)).filter((id) =>
        id.includes(filter),
      );
    const input = doc.createElement('input');
    input.setAttribute('aria-label', 'Filter ids');
    input.addEventListener('input', () => {
      filter = input.value;
      selection.notifyQueryChange('filter');
      render();
    });
    const inspector = doc.createElement('pre');
    inspector.setAttribute('role', 'status');
    inspector.setAttribute('aria-label', 'Selection state');
    const list = doc.createElement('div');
    list.setAttribute('role', 'grid');
    list.setAttribute('aria-multiselectable', String(mode !== 'single'));
    list.setAttribute('aria-label', 'Rows');
    const render = () => {
      const visible = ids().slice(0, WINDOW);
      list.replaceChildren(
        ...visible.map((id) => {
          const row = doc.createElement('div');
          row.setAttribute('role', 'row');
          row.setAttribute('aria-selected', String(selection.isSelected(id)));
          row.tabIndex = 0;
          const cell = doc.createElement('div');
          cell.setAttribute('role', 'gridcell');
          cell.textContent = `Row ${id}`;
          row.append(cell);
          const toggle = () => {
            if (mode === 'range' && anchor)
              selection.selectRange(visible, anchor, id);
            else if (selection.isSelected(id)) selection.deselectRows([id]);
            else selection.selectRows([id]);
            anchor = id;
            render();
          };
          row.addEventListener('click', toggle);
          row.addEventListener('keydown', (event) => {
            if (event.key === ' ') {
              event.preventDefault();
              toggle();
            }
          });
          return row;
        }),
      );
      const state = selection.getSelection();
      inspector.textContent = `${JSON.stringify(state)}\ncount: ${selection.getCount(
        ids().length,
      )}`;
    };
    target.append(
      input,
      action(doc, 'Select all matching', () => {
        selection.selectAll();
        render();
      }),
      action(doc, 'Clear', () => {
        selection.clear();
        render();
      }),
      inspector,
      list,
    );
    render();
  },
} satisfies Example;
