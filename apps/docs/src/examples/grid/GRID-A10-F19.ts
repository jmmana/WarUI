import type { Example } from '../../lib/examples.js';
import { mountFilterDemo } from './_demo/filter-demo.js';

const source =
  "let cheap = false;\nconst { filters, demo } = mountFilterDemo(target, {\n  external: { label: () => (cheap ? 'Price under 100' : undefined), test: (row) => row.price < 100, clear: () => (cheap = false) },\n});\ndemo.toggle('Only cheap items', false, (on) => {\n  cheap = on;\n  filters.refresh();\n});\ndemo.input('Search', { type: 'search' }, (text) => filters.setQuick(text));";

export default {
  featureId: 'GRID-A10-F19',
  title: 'External filters',
  description:
    'The application can supply its own predicate, driven by UI outside the grid such as dashboard toggles. The predicate is combined with the column filters and quick search. The grid is told to re-run it whenever the external state changes.',
  expectedBehavior:
    'The dashboard toggle outside the grid filters cheap items and combines with other filters.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'external.test',
      description: 'Application predicate.',
    },
    {
      kind: 'Option',
      name: 'external.label',
      description: 'Shown while active',
    },
    { kind: 'Option', name: 'undefined disables it.', description: '' },
    {
      kind: 'Method',
      name: 'refresh',
      description: 'Re-applies after outside changes.',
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
    let cheap = false;
    const { filters, demo } = mountFilterDemo(target, {
      external: {
        label: () => (cheap ? 'Price under 100' : undefined),
        test: (row) => row.price < 100,
        clear: () => (cheap = false),
      },
    });
    demo.toggle('Only cheap items', false, (on) => {
      cheap = on;
      filters.refresh();
    });
    demo.input('Search', { type: 'search' }, (text) => filters.setQuick(text));
  },
} satisfies Example;
