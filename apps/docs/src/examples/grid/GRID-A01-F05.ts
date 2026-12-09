import { rowModelStages } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { createPeopleGrid, mountGridDemo } from './_demo/index.js';

const source = `const api = createGrid({ rows, columns, pipeline: { filter: row => row.age > 30 } });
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
    const api = createPeopleGrid(500);
    const demo = mountGridDemo(target, { grid: api });
    const list = doc.createElement('ol');
    list.setAttribute('aria-label', 'Row model stages');
    demo.box('Pipeline stages').append(list);
    const status = demo.output('Recomputed stages', '', 'Last recompute');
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
    demo.input('Filter names', { type: 'search' }, (text) => {
      const query = text.toLowerCase();
      const { filter: _oldFilter, ...pipeline } = api.getState().query.pipeline;
      api.setPipeline({
        ...pipeline,
        ...(query && {
          filter: (row) => row.name.toLowerCase().includes(query),
        }),
      });
      refresh();
    });
    demo.select(
      'Sort column',
      [
        ['', 'Input order'],
        ['age', 'Age'],
        ['name', 'Name'],
      ],
      (value) => {
        api.setSort(value ? [{ columnId: value, direction: 'asc' }] : []);
        refresh();
      },
    );
    demo.select(
      'Group by',
      [
        ['', 'No grouping'],
        ['gender', 'Gender'],
      ],
      (value) => {
        const { groupBy: _oldGroup, ...pipeline } =
          api.getState().query.pipeline;
        api.setPipeline({
          ...pipeline,
          ...(value && { groupBy: (row) => String(row.gender) }),
        });
        refresh();
      },
    );
    demo.select(
      'Page size',
      [
        ['', 'All rows'],
        ['10', '10'],
        ['25', '25'],
        ['50', '50'],
      ],
      (value) => {
        const {
          pageSize: _size,
          pageIndex: _page,
          ...pipeline
        } = api.getState().query.pipeline;
        api.setPipeline({
          ...pipeline,
          ...(value && { pageSize: Number(value) }),
        });
        refresh();
      },
    );
    let width = 72;
    demo.button('Change unrelated column width', () => {
      api.setColumnWidth('id', ++width);
      refresh();
    });
    refresh();
  },
} satisfies Example;
