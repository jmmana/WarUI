import type { ErrorPolicy } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { createPeopleGrid, mountGridDemo } from './_demo/index.js';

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
    const api = createPeopleGrid(500, {
      errorPolicy: String(values.policy ?? 'quarantine') as ErrorPolicy,
    });
    const demo = mountGridDemo(target, { grid: api });
    // demo.log renders li items inside role=log, which axe rejects: use a pre.
    const logElement = target.ownerDocument.createElement('pre');
    logElement.setAttribute('role', 'log');
    logElement.setAttribute('aria-label', 'Error log');
    logElement.tabIndex = 0;
    demo.box('Error log').append(logElement);
    const log = {
      add(message: string) {
        logElement.textContent += `${message}\n`;
      },
    };
    const status = demo.output('Plugin status', '', 'Plugin status');
    api.on('grid:error', ({ source: s, error }) => {
      log.add(`${s.pluginId}.${s.hook}: ${(error as Error).message}`);
    });
    const refresh = () => {
      const first = api
        .getVisibleRows()
        .slice(0, 3)
        .map((row) => row.id)
        .join(', ');
      status.value = `rows: ${first}; quarantined: ${
        api.getQuarantinedPlugins().join(', ') || 'none'
      }`;
    };
    api.subscribe((state) => state.version, refresh);
    let ascending = true;
    demo.button('Sort', () => {
      api.setSort([{ columnId: 'age', direction: ascending ? 'asc' : 'desc' }]);
      ascending = !ascending;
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
              log.add(`rethrown: ${(error as Error).message}`);
            refresh();
          });
      }
      refresh();
    });
    demo.button('Re-enable plugin', () => {
      api.reenablePlugin('faulty');
      refresh();
    });
    refresh();
  },
} satisfies Example;
