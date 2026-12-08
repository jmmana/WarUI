import { createServerFilter } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountFilterDemo, filterRows } from './_demo/filter-demo.js';

const source =
  "let send = (_: string) => {};\nlet served: readonly (typeof filterRows)[number][] = filterRows;\nconst { filters, demo, redraw } = mountFilterDemo(target, { onChange: () => send(filters.serialize()) }, { getRows: () => served });\nconst log = demo.log('Requests');\nconst request = createServerFilter<(typeof filterRows)[number]>({\n  load: (state, signal) =>\n    new Promise((resolve) => {\n      log.add(state);\n      const query = (JSON.parse(state) as { quick: string }).quick.toLowerCase();\n      const timer = setTimeout(() => resolve(filterRows.filter((r) => String(r.product).toLowerCase().includes(query))), 300);\n      signal.addEventListener('abort', () => clearTimeout(timer));\n    }),\n  onRows: (rows) => {\n    served = rows;\n    redraw();\n  },\n  onLoading: (loading) => demo.view.setBusy(loading ? 'dim' : 'off', 'Loading'),\n});\nsend = (state) => void request(state);\ndemo.input('Search server', { type: 'search' }, (text) => filters.setQuick(text));";

export default {
  featureId: 'GRID-A10-F27',
  title: 'Server-side filtering mode',
  description:
    'In server mode, the grid does no local predicate evaluation. It emits the serialized filter model, quick search and query tree to a datasource, with cancellation of superseded requests. This lets very large data sets be filtered where the data lives.',
  expectedBehavior:
    'Typing sends the serialized filter; only the latest response is shown.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'createServerFilter',
      description: 'Sends the state to a server',
    },
    { kind: 'Option', name: 'stale responses are aborted.', description: '' },
    { kind: 'Method', name: 'serialize', description: 'The payload.' },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target) {
    let send = (_: string) => {};
    let served: readonly (typeof filterRows)[number][] = filterRows;
    const { filters, demo, redraw } = mountFilterDemo(
      target,
      { onChange: () => send(filters.serialize()) },
      { getRows: () => served },
    );
    const log = demo.log('Requests');
    const request = createServerFilter<(typeof filterRows)[number]>({
      load: (state, signal) =>
        new Promise((resolve) => {
          log.add(state);
          const query = (
            JSON.parse(state) as { quick: string }
          ).quick.toLowerCase();
          const timer = setTimeout(
            () =>
              resolve(
                filterRows.filter((r) =>
                  String(r.product).toLowerCase().includes(query),
                ),
              ),
            300,
          );
          signal.addEventListener('abort', () => clearTimeout(timer));
        }),
      onRows: (rows) => {
        served = rows;
        redraw();
      },
      onLoading: (loading) =>
        demo.view.setBusy(loading ? 'dim' : 'off', 'Loading'),
    });
    send = (state) => void request(state);
    demo.input('Search server', { type: 'search' }, (text) =>
      filters.setQuick(text),
    );
  },
} satisfies Example;
