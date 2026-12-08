import { createRowSorter, sortModelToQuery } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountSortDemo, sortSamples, sortColumns } from './_demo/sort-demo.js';

const source =
  "let busy = (_: boolean) => {};\nlet log = (_: string) => {};\nconst server = createRowSorter<(typeof sortSamples)[number]>((row, id) => row[id as 'id']);\nconst { sort, demo } = mountSortDemo(target, sortSamples, sortColumns, {\n  sortMode: 'server',\n  getRows: (model, signal) =>\n    new Promise((resolve) => {\n      log(`request ${sortModelToQuery(model) || 'unsorted'}`);\n      const timer = setTimeout(() => resolve(server(sortSamples, model)), 400);\n      signal.addEventListener('abort', () => clearTimeout(timer));\n    }),\n  onLoading: (loading) => busy(loading),\n});\nconst events = demo.log('Server requests');\nlog = (message) => events.add(message);\nbusy = (loading) => {\n  demo.view.setBusy(loading ? 'dim' : 'off', 'Loading');\n  if (!loading) demo.refresh();\n};\nvoid sort.whenLoaded().then(() => demo.refresh());";

export default {
  featureId: 'GRID-A09-F16',
  title: 'Server-Side Sorting',
  description:
    'In server mode, the grid does not reorder rows itself. It emits the sortModel to a data source and renders the rows the server returns. Loading states, request cancellation and serialisation of the sortModel into query parameters are defined, so large remote datasets sort correctly.',
  expectedBehavior:
    'A header click shows Loading, then the rows the simulated server returned. A quicker second click cancels the first request.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'sortMode',
      description: "'server' leaves ordering to getRows.",
    },
    {
      kind: 'Option',
      name: 'getRows',
      description: 'Receives the sort model and an AbortSignal.',
    },
    {
      kind: 'Event',
      name: 'onLoading',
      description: 'Loading state of the request.',
    },
    {
      kind: 'Method',
      name: 'whenLoaded',
      description: 'Resolves when the request settles.',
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
    let busy = (_: boolean) => {};
    let log = (_: string) => {};
    const server = createRowSorter<(typeof sortSamples)[number]>(
      (row, id) => row[id as 'id'],
    );
    const { sort, demo } = mountSortDemo(target, sortSamples, sortColumns, {
      sortMode: 'server',
      getRows: (model, signal) =>
        new Promise((resolve) => {
          log(`request ${sortModelToQuery(model) || 'unsorted'}`);
          const timer = setTimeout(
            () => resolve(server(sortSamples, model)),
            400,
          );
          signal.addEventListener('abort', () => clearTimeout(timer));
        }),
      onLoading: (loading) => busy(loading),
    });
    const events = demo.log('Server requests');
    log = (message) => events.add(message);
    busy = (loading) => {
      demo.view.setBusy(loading ? 'dim' : 'off', 'Loading');
      if (!loading) demo.refresh();
    };
    void sort.whenLoaded().then(() => demo.refresh());
  },
} satisfies Example;
