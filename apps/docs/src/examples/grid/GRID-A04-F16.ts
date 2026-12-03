import {
  createGrid,
  type GridApi,
  type WindowResult,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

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
    const doc = target.ownerDocument;
    const button = (label: string, run: () => void) => {
      const b = doc.createElement('button');
      b.type = 'button';
      b.textContent = label;
      b.addEventListener('click', run);
      return b;
    };
    const checkbox = (label: string) => {
      const input = doc.createElement('input');
      input.type = 'checkbox';
      input.checked = true;
      const wrap = doc.createElement('label');
      wrap.append(input, ' ' + label);
      return { input, wrap };
    };
    const range = checkbox('Cancel out-of-range requests');
    const honours = checkbox('Source honours signal');
    const log = doc.createElement('ul');
    log.setAttribute('role', 'log');
    log.setAttribute('aria-label', 'Request log');

    let api: GridApi<Row>;
    let counter = 0;
    let filterCount = 0;
    const create = () => {
      const items = new Map<
        number,
        { item: HTMLElement; label: string; n: number }
      >();
      const grid = createGrid<Row>({
        batching: 'sync',
        rows: [],
        columns: [{ id: 'id', field: 'id' }],
        rowModel: 'remote',
        blockSize: 10,
        cancelOutOfRangeRequests: range.input.checked,
        remoteSource: {
          fetchWindow: (request) => {
            const n = ++counter;
            const label = `Request ${n} rows ${request.startIndex}-${request.endIndex}`;
            const item = doc.createElement('li');
            item.textContent = `${label}: pending`;
            log.append(item);
            items.set(request.requestId, { item, label, n });
            const delay = request.startIndex === 0 ? 0 : 2000;
            return new Promise<WindowResult<Row>>((resolve, reject) => {
              const timer = setTimeout(() => {
                if (request.signal.aborted) {
                  const was = item.textContent ?? '';
                  const reason = was.split(': ').slice(1).join(': ');
                  item.textContent = `${label}: discarded (${reason})`;
                } else item.textContent = `${label}: loaded`;
                resolve({
                  rows: Array.from(
                    { length: request.endIndex - request.startIndex },
                    (_, i) => ({ id: request.startIndex + i }),
                  ),
                  totalCount: 1000,
                });
              }, delay);
              request.signal.addEventListener('abort', () => {
                if (!honours.input.checked) return;
                clearTimeout(timer);
                reject(new DOMException('Aborted', 'AbortError'));
              });
            });
          },
        },
      });
      grid.on('requestCancelled', (event) => {
        const entry = items.get(event.requestId);
        if (entry)
          entry.item.textContent = `${entry.label}: cancelled: ${event.reason}`;
      });
      api = grid;
      api.requestWindow(0, 10);
    };
    range.input.addEventListener('change', () => {
      api.dispose();
      create();
    });
    target.append(
      range.wrap,
      honours.wrap,
      button('Request rows 10 to 20', () => api.requestWindow(10, 20)),
      button('Request rows 20 to 30', () => api.requestWindow(20, 30)),
      button('Request rows 50 to 60', () => api.requestWindow(50, 60)),
      button('Change filter', () =>
        api.setPipeline({
          filterText: { columnId: 'id', text: String(++filterCount) },
        }),
      ),
      button('Destroy and recreate grid', () => {
        api.dispose();
        create();
      }),
      log,
    );
    create();
  },
} satisfies Example;
