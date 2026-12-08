import { createPeopleGrid, mountGridDemo } from './_demo/index.js';
import type { Example } from '../../lib/examples.js';

const source = `api.setSort([{ columnId: 'age', direction: 'desc' }]);
api.getSortModel();
api.setSort([]); // clear`;
const react = `api.setSort([{ columnId: 'age', direction: 'desc' }]);
api.getSortModel();
api.setSort([]); // clear`;

export default {
  featureId: 'GRID-A09-F14',
  title: 'Programmatic sort API',
  description:
    'Code can set, read and clear the sort model and listen for changes.',
  expectedBehavior:
    'The buttons sort by one or two columns or clear the sort, and the panel shows the model.',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'setSort',
      description: 'Replaces the sort model.',
    },
    { kind: 'Method', name: 'getSortModel', description: 'Reads it.' },
    { kind: 'Event', name: 'sortChanged', description: 'Fires on change.' },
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
    const demo = mountGridDemo(target, { grid });
    const model = demo.output('Sort model', '[]', 'Sort');
    grid.on('sortChanged', ({ sort }) => {
      model.value = JSON.stringify(sort);
    });
    demo.button('Oldest first', () =>
      grid.setSort([{ columnId: 'age', direction: 'desc' }]),
    );
    demo.button('Company, then name', () =>
      grid.setSort([
        { columnId: 'company', direction: 'asc' },
        { columnId: 'name', direction: 'asc' },
      ]),
    );
    demo.button('Clear sort', () => grid.setSort([]));
  },
} satisfies Example;
