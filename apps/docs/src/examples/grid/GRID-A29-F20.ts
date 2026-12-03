import { createGrid } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { action } from '../../lib/grid-demo.js';

const source = `const grid = createGrid({ rows, columns });
grid.setSort([{ columnId: 'label', direction: 'asc' }]);
grid.exportData({ format: 'csv' });`;

type RequestLog = (kind: string, target: string) => void;

function auditNetwork(
  window: Window & typeof globalThis,
  offline: boolean,
  log: RequestLog,
): () => void {
  const fetch = window.fetch;
  const socket = window.WebSocket;
  const open = window.XMLHttpRequest.prototype.open;
  const beacon = window.navigator.sendBeacon;
  const record = (kind: string, value: unknown) => {
    const target =
      typeof value === 'string'
        ? value
        : value instanceof window.Request
          ? value.url
          : value instanceof window.URL
            ? value.href
            : '(unknown)';
    log(kind, target);
  };
  window.fetch = new Proxy(fetch, {
    apply(original, self, args: unknown[]) {
      record('fetch', args[0]);
      return offline
        ? Promise.reject(new TypeError('Offline audit mode'))
        : Reflect.apply(original, self, args);
    },
  });
  window.WebSocket = new Proxy(socket, {
    construct(original, args: unknown[], target) {
      record('WebSocket', args[0]);
      if (offline) throw new Error('Offline audit mode');
      return Reflect.construct(original, args, target);
    },
  });
  window.XMLHttpRequest.prototype.open = new Proxy(open, {
    apply(original, self, args: unknown[]) {
      record('XHR', args[1]);
      if (offline) throw new Error('Offline audit mode');
      return Reflect.apply(original, self, args);
    },
  });
  window.navigator.sendBeacon = new Proxy(beacon, {
    apply(original, self, args: unknown[]) {
      record('beacon', args[0]);
      return offline ? false : Reflect.apply(original, self, args);
    },
  });
  const observer = new window.PerformanceObserver((entries) => {
    for (const entry of entries.getEntries()) {
      if (
        entry instanceof window.PerformanceResourceTiming &&
        !['fetch', 'xmlhttprequest', 'beacon'].includes(entry.initiatorType)
      ) {
        log(entry.initiatorType || 'resource', entry.name);
      }
    }
  });
  observer.observe({ type: 'resource' });
  return () => {
    observer.disconnect();
    window.fetch = fetch;
    window.WebSocket = socket;
    window.XMLHttpRequest.prototype.open = open;
    window.navigator.sendBeacon = beacon;
  };
}

export default {
  featureId: 'GRID-A29-F20',
  title: 'Offline and network audit',
  description:
    'Exercise grid operations and inspect attempted network activity.',
  expectedBehavior:
    'Local sort, filter and export run with zero grid requests.',
  controls: [
    {
      name: 'offline',
      label: 'Block network APIs during audit',
      type: 'checkbox',
      default: false,
    },
    {
      name: 'export',
      label: 'Include CSV export',
      type: 'checkbox',
      default: true,
    },
    { name: 'theme', label: 'Switch theme', type: 'checkbox', default: false },
    {
      name: 'locale',
      label: 'Spanish locale',
      type: 'checkbox',
      default: false,
    },
  ],
  api: [],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: source,
  },
  render(host, values) {
    const doc = host.ownerDocument;
    const window = doc.defaultView;
    const table = doc.createElement('table');
    table.createCaption().textContent = 'Request monitor';
    const headings = table.createTHead().insertRow();
    for (const label of ['Type', 'Destination']) {
      const header = doc.createElement('th');
      header.scope = 'col';
      header.textContent = label;
      headings.append(header);
    }
    const monitor = table.createTBody();
    const summary = doc.createElement('p');
    summary.setAttribute('role', 'status');
    summary.textContent = 'Ready to audit';
    const preview = doc.createElement('pre');
    preview.setAttribute('aria-label', 'Local grid output');
    let running = false;
    const run = action(doc, 'Run network audit', () => {
      if (!window || running) return;
      running = true;
      monitor.replaceChildren();
      let requests = 0;
      const stop = auditNetwork(
        window,
        values.offline === true,
        (kind, destination) => {
          const entry = monitor.insertRow();
          entry.insertCell().textContent = kind;
          entry.insertCell().textContent = destination;
          requests++;
        },
      );
      try {
        const grid = createGrid({
          rows: [
            { label: 'Medellín', amount: 100 },
            { label: 'Bogotá', amount: 200 },
          ],
          getRowId: ({ label }) => label,
          columns: [
            { id: 'label', field: 'label' },
            { id: 'amount', field: 'amount' },
          ],
          batching: 'sync',
        });
        grid.setSort([{ columnId: 'label', direction: 'asc' }]);
        grid.setPipeline({ filter: ({ amount }) => amount > 100 });
        const rows = grid.getVisibleRows();
        preview.lang = values.locale ? 'es' : 'en';
        preview.dataset.theme = values.theme ? 'dark' : 'light';
        preview.textContent = rows
          .map(
            ({ label, amount }) =>
              `${label}: ${new Intl.NumberFormat(preview.lang).format(amount)}`,
          )
          .join('\n');
        if (values.export)
          grid.exportData({ format: 'csv', fileName: 'offline' });
        grid.dispose();
      } finally {
        window.setTimeout(() => {
          stop();
          summary.textContent = `${requests} grid requests`;
          running = false;
        }, 150);
      }
    });
    host.append(run, summary, preview, table);
  },
} satisfies Example;
