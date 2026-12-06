import { createSelectionEngine } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

const source = `const selection = createSelectionEngine({ mode: 'multi' });
selection.on(({ added, removed }) => log(added, removed));
selection.selectAll();            // { inclusive: false, except: [] }
selection.deselectRows(['42']);   // { inclusive: false, except: ['42'] }
selection.getCount(100_000);      // 99999`;

const TOTAL = 100_000;
const WINDOW = 200;

interface Item {
  id: string;
  label: string;
}
const item = (id: string): Item => ({ id, label: `Row ${id}` });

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
    const mode = String(values.mode ?? 'multi') as 'single' | 'multi' | 'range';
    const selection = createSelectionEngine({ mode });
    let filter = '';
    let anchor = '';
    const ids = () =>
      Array.from({ length: TOTAL }, (_, i) => String(i + 1)).filter((id) =>
        id.includes(filter),
      );
    const demo = mountGridDemo<Item>(target, {
      label: 'Rows',
      data: [],
      columns: [{ id: 'label', field: 'label', header: 'Row', width: 320 }],
      hideStatus: true,
      selection: mode === 'single' ? 'single' : 'multiple',
      rowId: (row) => row.id,
      getRows: () => ids().slice(0, WINDOW).map(item),
      isRowSelected: (id) => selection.isSelected(id),
      onRowActivate: (id) => {
        if (mode === 'range' && anchor)
          selection.selectRange(ids().slice(0, WINDOW), anchor, id);
        else if (selection.isSelected(id)) selection.deselectRows([id]);
        else selection.selectRows([id]);
        anchor = id;
        render();
      },
    });
    demo.stat('Total rows', TOTAL.toLocaleString('en-US'));
    const inspector = demo.output('Selection state', '', 'Selection');
    inspector.style.whiteSpace = 'pre-wrap';
    demo.input('Filter ids', { type: 'search' }, (text) => {
      filter = text;
      selection.notifyQueryChange('filter');
      render();
    });
    demo.button('Select all matching', () => {
      selection.selectAll();
      render();
    });
    demo.button('Clear', () => {
      selection.clear();
      render();
    });
    function render() {
      demo.refresh();
      const state = selection.getSelection();
      inspector.value = `${JSON.stringify(state)}\ncount: ${selection.getCount(
        ids().length,
      )}`;
    }
    render();
  },
} satisfies Example;
