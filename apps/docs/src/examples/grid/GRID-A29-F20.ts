import { createGrid } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { createPeople, mountGridDemo } from './_demo/index.js';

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
  controls: [],
  api: [],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: source,
  },
  render(host) {
    const window = host.ownerDocument.defaultView;
    type Row = { id: string; label: string; amount: number };
    const data: Row[] = [
      { id: 'medellin', label: 'Medellín', amount: 100 },
      { id: 'bogota', label: 'Bogotá', amount: 200 },
      ...createPeople(200).map(({ id, name, balance }) => ({
        id: String(id),
        label: name,
        amount: Math.round(balance),
      })),
    ];
    const settings = {
      offline: false,
      export: true,
      theme: false,
      locale: false,
    };
    const createLocalGrid = () => {
      const lang = settings.locale ? 'es' : 'en';
      return createGrid<Row>({
        rows: data,
        getRowId: ({ id }) => id,
        defaultColDef: { sortable: true },
        columns: [
          { id: 'label', field: 'label', header: 'Label', width: 240 },
          {
            id: 'amount',
            field: 'amount',
            header: 'Amount',
            width: 160,
            valueFormatter: (value) =>
              new Intl.NumberFormat(lang).format(Number(value)),
          },
        ],
        batching: 'sync',
      });
    };
    let grid = createLocalGrid();
    const demo = mountGridDemo<Row>(host, {
      grid,
      label: 'Local grid output',
    });
    const rebuild = () => {
      const next = createLocalGrid();
      demo.setGrid(next);
      grid.dispose();
      grid = next;
    };
    demo.toggle('Block network APIs during audit', settings.offline, (on) => {
      settings.offline = on;
    });
    demo.toggle('Include CSV export', settings.export, (on) => {
      settings.export = on;
    });
    demo.toggle('Switch theme', settings.theme, (on) => {
      settings.theme = on;
      demo.view.element.dataset.theme = on ? 'dark' : 'light';
    });
    demo.toggle('Spanish locale', settings.locale, (on) => {
      settings.locale = on;
      rebuild();
    });
    const summary = demo.output('Audit result', 'Ready to audit', 'Audit');
    const monitor = demo.log('Request monitor', 'Requests');
    let running = false;
    demo.button(
      'Run network audit',
      () => {
        if (!window || running) return;
        running = true;
        monitor.clear();
        const stop = auditNetwork(
          window,
          settings.offline,
          (kind, destination) => monitor.add(`${kind} ${destination}`),
        );
        try {
          rebuild();
          grid.setSort([{ columnId: 'label', direction: 'asc' }]);
          grid.setPipeline({ filter: ({ amount }) => amount > 100 });
          demo.refresh();
          if (settings.export)
            grid.exportData({ format: 'csv', fileName: 'offline' });
        } finally {
          window.setTimeout(() => {
            stop();
            summary.value = `${monitor.size} grid requests`;
            running = false;
          }, 150);
        }
      },
      { primary: true },
    );
  },
} satisfies Example;
