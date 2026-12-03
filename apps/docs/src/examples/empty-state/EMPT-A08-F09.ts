import { choice } from '../../lib/element-example.js';
import {
  frameworkExample,
  native,
  panel,
} from '../../lib/empty-state-framework-example.js';

export default frameworkExample(
  {
    featureId: 'EMPT-A08-F09',
    title: 'Data adapter round trips',
    description:
      'Map a list or nested API response into the same component binding.',
    expectedBehavior:
      'Both formats display No items. The round trip retains the selected shape and any response metadata.',
    controls: [choice('adapter', 'Adapter', 'list', ['list', 'response'])],
    api: [
      {
        kind: 'Function',
        name: 'emptyStateListAdapter',
        description: 'Maps a nullable list to component items and back.',
      },
      {
        kind: 'Function',
        name: 'emptyStateDataAdapter',
        description:
          'Maps a host data shape using caller-supplied immutable read and write functions.',
      },
    ],
    async render(target, { adapter }) {
      const { emptyStateDataAdapter, emptyStateListAdapter } =
        await import('@warlockcode/warui/components/empty-state/framework');
      const view = await native(target);
      view.type = '';
      view.autoShow = true;
      const output = panel(target, 'Round-tripped data');
      if (adapter === 'response') {
        const source = { page: 1, results: { rows: [] as readonly string[] } };
        const mapping = emptyStateDataAdapter(
          (data: typeof source) => data.results.rows,
          (data, rows) => ({ ...data, results: { ...data.results, rows } }),
        );
        const model = mapping.toModel(source);
        view.items = model.items;
        output.value = JSON.stringify(mapping.fromModel(model, source));
      } else {
        const source: readonly string[] = [];
        const mapping = emptyStateListAdapter<string>();
        const model = mapping.toModel(source);
        view.items = model.items;
        output.value = JSON.stringify(mapping.fromModel(model, source));
      }
    },
  },
  {
    html: `import { emptyStateDataAdapter } from '@warlockcode/warui/components/empty-state/framework';
const adapter = emptyStateDataAdapter(
  (response) => response.results.rows,
  (response, rows) => ({ ...response, results: { ...response.results, rows } }),
);
view.items = adapter.toModel(response).items;`,
  },
);
