import { rowModelStages } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { action, productGrid } from '../../lib/grid-demo.js';

const source = `const api = createGrid({ rows, columns, pipeline: { filter: row => row.stock > 0 } });
api.on('rowModel:recomputed', ({ stages }) => console.log(stages));
console.log(api.getStageRows('filter'));`;

export default {
  featureId: 'GRID-A01-F05',
  title: 'Staged row model pipeline',
  description: 'Inspect the output size and recompute count of every stage.',
  expectedBehavior:
    'Filtering invalidates downstream stages, pagination invalidates only the final two, and column resizing leaves the row model cached.',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'getRowModel',
      description:
        'Reads the current outputs of the fixed seven-stage pipeline.',
    },
    {
      kind: 'Method',
      name: 'getStageRows',
      description: 'Reads the immutable row list at one stage.',
    },
    {
      kind: 'Event',
      name: 'rowModel:recomputed',
      description: 'Reports ordered stage names after actual computation.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target) {
    const doc = target.ownerDocument;
    const api = productGrid(1000);
    const list = doc.createElement('ol');
    list.setAttribute('aria-label', 'Row model stages');
    const status = doc.createElement('output');
    status.setAttribute('aria-label', 'Recomputed stages');
    const counts = new Map<string, number>();
    api.on('rowModel:recomputed', ({ stages }) => {
      for (const stage of stages)
        counts.set(stage, (counts.get(stage) ?? 0) + 1);
      status.value = 'Recomputed: ' + stages.join(', ');
    });
    const refresh = () => {
      status.value = 'No stage recomputed';
      const model = api.getRowModel();
      list.replaceChildren(
        ...rowModelStages.map((stage) => {
          const item = doc.createElement('li');
          item.textContent = `${stage}: ${model[stage].length} rows, ${counts.get(stage) ?? 0} runs`;
          return item;
        }),
      );
    };
    const field = <T extends HTMLElement>(label: string, control: T) => {
      const wrapper = doc.createElement('label');
      wrapper.append(label + ' ', control);
      return wrapper;
    };
    const text = doc.createElement('input');
    text.type = 'search';
    text.addEventListener('input', () => {
      const query = text.value.toLowerCase();
      const { filter: _oldFilter, ...pipeline } = api.getState().query.pipeline;
      api.setPipeline({
        ...pipeline,
        ...(query && {
          filter: (row) => row.name.toLowerCase().includes(query),
        }),
      });
      refresh();
    });
    const sort = doc.createElement('select');
    sort.add(new Option('Input order', ''));
    sort.add(new Option('Price', 'price'));
    sort.add(new Option('Name', 'name'));
    sort.addEventListener('change', () => {
      api.setSort(
        sort.value ? [{ columnId: sort.value, direction: 'asc' }] : [],
      );
      refresh();
    });
    const group = doc.createElement('select');
    group.add(new Option('No grouping', ''));
    group.add(new Option('Stock', 'stock'));
    group.addEventListener('change', () => {
      const { groupBy: _oldGroup, ...pipeline } = api.getState().query.pipeline;
      api.setPipeline({
        ...pipeline,
        ...(group.value && { groupBy: (row) => String(row.stock) }),
      });
      refresh();
    });
    const size = doc.createElement('select');
    size.add(new Option('All rows', ''));
    for (const pageSize of [10, 25, 50]) size.add(new Option(String(pageSize)));
    size.addEventListener('change', () => {
      const {
        pageSize: _size,
        pageIndex: _page,
        ...pipeline
      } = api.getState().query.pipeline;
      api.setPipeline({
        ...pipeline,
        ...(size.value && { pageSize: Number(size.value) }),
      });
      refresh();
    });
    let width = 100;
    target.append(
      field('Filter products', text),
      field('Sort column', sort),
      field('Group by', group),
      field('Page size', size),
      action(doc, 'Change unrelated column width', () => {
        api.setColumnWidth('id', ++width);
        refresh();
      }),
      status,
      list,
    );
    refresh();
  },
} satisfies Example;
