import { createGrid, type GridApi } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

interface Row {
  id: number;
  filter: string;
}

const source = `const api = createGrid({
  rows: [],
  columns: [{ id: 'id', field: 'id' }],
  rowModel: 'remote',
  remoteSource: {
    fetchWindow: async ({ startIndex, endIndex, modelVersion, sequence }) => {
      const response = await fetch(\`/api/rows?from=\${startIndex}&to=\${endIndex}&seq=\${sequence}\`);
      const { rows, totalCount, version } = await response.json();
      return { rows, totalCount, dataVersion: version };
    },
  },
});
api.on('responseDiscarded', ({ requestId, reason }) => log(requestId, reason));`;

export default {
  featureId: 'GRID-A04-F20',
  title: 'Out-of-order response handling',
  description:
    'Requests carry a model version and a sequence number. A response that no longer matches the current sort or filter is discarded. Earlier filter changes get the slowest responses, so reordering always happens.',
  expectedBehavior:
    "With protection on, late responses are logged as 'discarded: staleModel' and the grid shows the final filter. With protection off (teaching harness only), the last response to arrive wins and the display shows a stale filter.",
  controls: [
    {
      name: 'protection',
      label: 'Out-of-order protection',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'latency',
      label: 'Maximum latency (ms)',
      type: 'number',
      default: 1500,
      min: 200,
      max: 3000,
    },
  ],
  api: [
    {
      kind: 'Property',
      name: 'request.modelVersion',
      description: 'Counter that changes with every sort or filter change.',
    },
    {
      kind: 'Property',
      name: 'request.sequence',
      description: 'Increases with every request.',
    },
    {
      kind: 'Property',
      name: 'WindowResult.dataVersion',
      description: 'Optional monotonic server data version.',
    },
    {
      kind: 'Event',
      name: 'responseDiscarded',
      description: 'Reports a discarded response and its reason.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target, values) {
    const doc = target.ownerDocument;
    const protectedMode = values.protection !== false;
    const maxLatency = Number(values.latency) || 1500;
    const minLatency = 100;
    const status = doc.createElement('p');
    status.setAttribute('role', 'status');
    status.setAttribute('aria-label', 'Displayed filter');
    status.textContent = 'Showing filter: none';
    const grid = doc.createElement('div');
    grid.setAttribute('role', 'grid');
    grid.setAttribute('aria-label', 'Results');
    const log = doc.createElement('ul');
    log.setAttribute('role', 'log');
    log.setAttribute('aria-label', 'Response log');

    const show = (rows: readonly Row[]) => {
      grid.replaceChildren(
        ...rows.map((row) => {
          const line = doc.createElement('div');
          line.setAttribute('role', 'row');
          const cell = doc.createElement('span');
          cell.setAttribute('role', 'gridcell');
          cell.textContent = `${row.filter} result ${row.id}`;
          line.append(cell);
          return line;
        }),
      );
      const first = rows[0];
      if (first)
        status.textContent = `Showing filter: ${first.filter}${protectedMode ? '' : ' (unprotected)'}`;
    };

    let filter = '';
    let step = 0;
    const api: GridApi<Row> = createGrid<Row>({
      batching: 'sync',
      rows: [],
      columns: [{ id: 'id', field: 'id' }],
      rowModel: 'remote',
      remoteSource: {
        fetchWindow: (request) => {
          const text = filter;
          const delay =
            minLatency + ((maxLatency - minLatency) * (2 - step)) / 2;
          return new Promise((resolve) => {
            setTimeout(() => {
              const rows = Array.from(
                { length: request.endIndex - request.startIndex },
                (_, i) => ({ id: request.startIndex + i, filter: text }),
              );
              if (!protectedMode) show(rows);
              resolve({ rows, totalCount: 5 });
            }, delay);
          });
        },
      },
    });
    api.on('remoteWindowLoaded', () => {
      if (!protectedMode) return;
      const rows: Row[] = [];
      for (let i = 0; i < 5; i++) {
        const row = api.getRemoteRow(i);
        if (row) rows.push(row);
      }
      show(rows);
    });
    api.on('responseDiscarded', (event) => {
      const item = doc.createElement('li');
      item.textContent = `Request ${event.requestId} discarded: ${event.reason}`;
      log.append(item);
    });

    const button = doc.createElement('button');
    button.type = 'button';
    button.textContent = 'Rapid filter changes';
    button.addEventListener('click', () => {
      ['A', 'AB', 'ABC'].forEach((text, index) => {
        filter = text;
        step = index;
        api.setPipeline({ filterText: { columnId: 'id', text } });
        api.requestWindow(0, 5);
      });
    });
    target.append(button, status, grid, log);
  },
} satisfies Example;
