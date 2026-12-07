import {
  createGrid,
  type GridApi,
  type WindowResult,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountRemoteDemo } from './_demo/remote-demo.js';

interface Row {
  id: number;
}

const source = `const api = createGrid({
  rows: [],
  columns: [{ id: 'id', field: 'id' }],
  rowModel: 'remote',
  blockSize: 10,
  cancelOutOfRangeRequests: true,
  remoteSource: {
    fetchWindow: async ({ startIndex, endIndex, signal }) => {
      const response = await fetch(\`/api/rows?from=\${startIndex}&to=\${endIndex}\`, { signal });
      return response.json();
    },
  },
});
api.on('requestCancelled', ({ requestId, reason }) => log(requestId, reason));
api.cancelPendingRequests();`;

export default {
  featureId: 'GRID-A04-F16',
  title: 'Request cancellation',
  description:
    'Every request carries an AbortSignal. Requests that are no longer needed are aborted, and their results are ignored. Latency is 2000 ms, except for the first block, which is instant.',
  expectedBehavior:
    "Scrolling away from a pending block marks it 'cancelled: outOfRange'. A filter change marks earlier requests 'cancelled: modelChanged'. If the source ignores the signal, its late responses are logged as 'discarded'.",
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'request.signal',
      description: 'AbortSignal unique to each request.',
    },
    {
      kind: 'Option',
      name: 'cancelOutOfRangeRequests',
      description:
        'Abort requests whose range left the viewport. Defaults to true.',
    },
    {
      kind: 'Event',
      name: 'requestCancelled',
      description: 'Reports the request and its reason.',
    },
    {
      kind: 'Method',
      name: 'cancelPendingRequests',
      description: 'Aborts every pending request with reason manual.',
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
    let outOfRange = true;
    let honours = true;
    let counter = 0;
    let filterCount = 0;
    let addLine: (text: string) => HTMLElement | undefined = () => undefined;
    const create = (): GridApi<Row> => {
      const items = new Map<
        number,
        { item: HTMLElement | undefined; label: string }
      >();
      const grid = createGrid<Row>({
        batching: 'sync',
        rows: [],
        columns: [{ id: 'id', field: 'id', header: 'Id', width: 200 }],
        rowModel: 'remote',
        blockSize: 10,
        cancelOutOfRangeRequests: outOfRange,
        remoteSource: {
          fetchWindow: (request) => {
            const label = `Request ${++counter} rows ${request.startIndex}-${request.endIndex}`;
            const item = addLine(`${label}: pending`);
            items.set(request.requestId, { item, label });
            const delay = request.startIndex === 0 ? 0 : 2000;
            return new Promise<WindowResult<Row>>((resolve, reject) => {
              const timer = setTimeout(() => {
                if (item && request.signal.aborted) {
                  const was = item.textContent ?? '';
                  const reason = was.split(': ').slice(1).join(': ');
                  item.textContent = `${label}: discarded (${reason})`;
                } else if (item) item.textContent = `${label}: loaded`;
                resolve({
                  rows: Array.from(
                    { length: request.endIndex - request.startIndex },
                    (_, i) => ({ id: request.startIndex + i }),
                  ),
                  totalCount: 1000,
                });
              }, delay);
              request.signal.addEventListener('abort', () => {
                if (!honours) return;
                clearTimeout(timer);
                reject(new DOMException('Aborted', 'AbortError'));
              });
            });
          },
        },
      });
      grid.on('requestCancelled', (event) => {
        const entry = items.get(event.requestId);
        if (entry?.item)
          entry.item.textContent = `${entry.label}: cancelled: ${event.reason}`;
      });
      return grid;
    };
    let api = create();
    const remote = mountRemoteDemo(target, api, {
      label: 'Requested rows',
      hideStatus: true,
      height: 300,
      // Requests are made by the buttons only, so the log stays predictable.
      request: () => undefined,
    });
    const { demo } = remote;
    const log = demo.log('Request log', 'Requests');
    addLine = (text) => {
      log.add(text);
      return log.element.lastElementChild as HTMLElement;
    };
    const mount = () => {
      const previous = api;
      api = create();
      remote.useGrid(api);
      previous.dispose();
      api.requestWindow(0, 10);
    };
    demo.toggle('Cancel out-of-range requests', outOfRange, (on) => {
      outOfRange = on;
      mount();
    });
    demo.toggle('Source honours signal', honours, (on) => {
      honours = on;
    });
    for (const start of [10, 20, 50])
      demo.button(`Request rows ${start} to ${start + 10}`, () => {
        api.requestWindow(start, start + 10);
        remote.scrollTo(start);
      });
    demo.button('Change filter', () =>
      api.setPipeline({
        filterText: { columnId: 'id', text: String(++filterCount) },
      }),
    );
    demo.button('Destroy and recreate grid', mount);
    api.requestWindow(0, 10);
  },
} satisfies Example;
