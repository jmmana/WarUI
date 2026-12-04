import { createGrid, type ErrorPolicy } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { action } from '../../lib/grid-demo.js';

const source = `const api = createGrid({ columns, rows, errorPolicy: 'quarantine' }); // default
api.on('grid:error', ({ source, error }) => log(source.pluginId, source.hook, error));
await api.registerPlugin(faulty).catch(() => undefined); // setup threw
api.getQuarantinedPlugins(); // ['faulty']
api.reenablePlugin('faulty');`;

export default {
  featureId: 'GRID-A01-F20',
  title: 'Plugin isolation and error containment',
  description:
    'Plugin hooks run inside an error boundary that reports failures with attribution and applies a policy.',
  expectedBehavior:
    'Under quarantine, the first error disables the plugin and the grid keeps working. Under report, errors are logged and the plugin continues. Under rethrow, the error surfaces.',
  controls: [
    {
      name: 'enabled',
      label: 'Enable faulty plugin',
      type: 'checkbox',
      default: false,
    },
    {
      name: 'policy',
      label: 'Policy',
      type: 'select',
      default: 'quarantine',
      options: [
        { value: 'report', label: 'Report' },
        { value: 'quarantine', label: 'Quarantine' },
        { value: 'rethrow', label: 'Rethrow' },
      ],
    },
  ],
  api: [
    {
      kind: 'Function',
      name: 'GridOptions.errorPolicy',
      description: 'Creates the plugin error boundary.',
    },
    {
      kind: 'Option',
      name: 'errorPolicy',
      description: 'report, quarantine (default) or rethrow.',
    },
    {
      kind: 'Method',
      name: 'getQuarantinedPlugins',
      description: 'Lists disabled plugin ids.',
    },
    {
      kind: 'Method',
      name: 'reenablePlugin',
      description: 'Re-enables a quarantined plugin.',
    },
    {
      kind: 'Event',
      name: 'grid:error',
      description:
        'Payload with source.pluginId, source.hook and the original error.',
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
    const log = doc.createElement('pre');
    log.setAttribute('role', 'log');
    log.setAttribute('aria-label', 'Error log');
    const status = doc.createElement('p');
    status.setAttribute('role', 'status');
    const api = createGrid<{ id: string }>({
      batching: 'sync',
      rows: [3, 1, 2].map((n) => ({ id: String(n) })),
      columns: [{ id: 'id', field: 'id' }],
      errorPolicy: String(values.policy ?? 'quarantine') as ErrorPolicy,
    });
    api.on('grid:error', ({ source: s, error }) => {
      log.textContent += `${s.pluginId}.${s.hook}: ${(error as Error).message}\n`;
    });
    const guard = { getQuarantinedPlugins: () => api.getQuarantinedPlugins() };
    const rows = [3, 1, 2];
    let order = [...rows];
    const refresh = () => {
      status.textContent = `rows: ${order.join(', ')}; quarantined: ${
        guard.getQuarantinedPlugins().join(', ') || 'none'
      }`;
    };
    target.append(
      action(doc, 'Sort', () => {
        order = [...order].sort();
        if (values.enabled) {
          void api
            .registerPlugin({
              id: 'faulty',
              version: '1.0.0',
              setup() {
                throw new Error('plugin failed');
              },
            })
            .catch((error: unknown) => {
              if (values.policy === 'rethrow')
                log.textContent += `rethrown: ${(error as Error).message}\n`;
              refresh();
            });
        }
        refresh();
      }),
      action(doc, 'Re-enable plugin', () => {
        api.reenablePlugin('faulty');
        refresh();
      }),
      status,
      log,
    );
    refresh();
  },
} satisfies Example;
