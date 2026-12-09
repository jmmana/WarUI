import { createGridFilterModel } from '@warlockcode/warui-core';
import { createPeopleGrid, mountGridDemo } from './_demo/index.js';
import type { Example } from '../../lib/examples.js';

const source = `filters.subscribe((model) => save(model));
filters.setModel({ columns: { name: { type: 'text', value: 'ada' } } });
filters.setModel({});`;
const react = `filters.subscribe((model) => save(model));
filters.setModel({ columns: { name: { type: 'text', value: 'ada' } } });
filters.setModel({});`;

export default {
  featureId: 'GRID-A10-F21',
  title: 'Filter model API and events',
  description:
    'The whole filter state is one serialisable object that code can read, replace and observe.',
  expectedBehavior:
    'Apply sets two conditions, Clear removes them, and each change is shown as JSON.',
  controls: [],
  api: [
    { kind: 'Method', name: 'getModel', description: 'Reads the model.' },
    { kind: 'Method', name: 'setModel', description: 'Replaces it.' },
    {
      kind: 'Method',
      name: 'subscribe',
      description: 'Fires after each change.',
    },
  ],
  sources: {
    html: source,
    react,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target) {
    const grid = createPeopleGrid(500);
    const filters = createGridFilterModel(grid);
    const demo = mountGridDemo(target, { grid });
    const model = demo.code('Filter model', JSON.stringify(filters.getModel()));
    filters.subscribe((next) => {
      model.textContent = JSON.stringify(next);
    });
    demo.button('Apply filter', () =>
      filters.setModel({
        columns: {
          name: { type: 'text', value: 'ada' },
          gender: { type: 'set', values: ['female'] },
        },
      }),
    );
    demo.button('Clear filter', () => filters.setModel({}));
  },
} satisfies Example;
