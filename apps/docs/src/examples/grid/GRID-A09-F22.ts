import { queryToSortModel, sortModelToQuery } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountSortDemo, sortSamples, sortColumns } from './_demo/sort-demo.js';

const source =
  "const { sort, demo } = mountSortDemo(target, sortSamples, sortColumns);\nconst result = demo.output('Restore result', 'Nothing restored');\nconst box = demo.input('Query', { type: 'text', value: 'priority:asc,amount:desc,ghost:up' }, () => {});\ndemo.button('Restore', () => {\n  const { sort: model, rejected } = queryToSortModel(box.value, sortColumns.map((c) => c.id));\n  sort.setSortModel(model);\n  result.textContent = `applied ${model.length}, ignored ${rejected.join(' ') || 'none'}`;\n});\ndemo.button('Copy current', () => (box.value = sortModelToQuery(sort.getSortModel())));";

export default {
  featureId: 'GRID-A09-F22',
  title: 'Persisting and Restoring Sort State',
  description:
    'The sort state can be serialised and restored, for example from a URL or from local storage. Restoring ignores invalid entries and reports them, so shared links and saved views work reliably.',
  expectedBehavior:
    'Restoring a shared query applies the valid keys and lists the ignored ones.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'sortModelToQuery',
      description: 'Serialises the sort.',
    },
    {
      kind: 'Method',
      name: 'queryToSortModel',
      description: 'Restores it and reports rejected entries.',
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
    const { sort, demo } = mountSortDemo(target, sortSamples, sortColumns);
    const result = demo.output('Restore result', 'Nothing restored');
    const box = demo.input(
      'Query',
      { type: 'text', value: 'priority:asc,amount:desc,ghost:up' },
      () => {},
    );
    demo.button('Restore', () => {
      const { sort: model, rejected } = queryToSortModel(
        box.value,
        sortColumns.map((c) => c.id),
      );
      sort.setSortModel(model);
      result.textContent = `applied ${model.length}, ignored ${rejected.join(' ') || 'none'}`;
    });
    demo.button(
      'Copy current',
      () => (box.value = sortModelToQuery(sort.getSortModel())),
    );
  },
} satisfies Example;
