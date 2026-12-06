import { definePlugin } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { createPeopleGrid, mountGridDemo, type Person } from './_demo/index.js';

type Item = Person;

const source = `const sorting = definePlugin({ id: 'sorting', version: '1.0.0' });
const selection = definePlugin({ id: 'selection', version: '1.0.0' });
const history = definePlugin({
  id: 'history',
  version: '1.0.0',
  dependsOn: ['selection'],
  keybindings: [{ key: 'Ctrl+Z', description: 'Undo' }],
});
const api = createGrid({ rows, columns, plugins: [history, sorting, selection] });
await api.registerPlugin(rowCounter);
api.on('plugin:registered', ({ id }) => console.log(id));
await api.unregisterPlugin('history');`;

const names = [
  'sorting',
  'filtering',
  'selection',
  'history',
  'validation',
] as const;
const sizes: Record<string, number> = {
  sorting: 4,
  filtering: 6,
  selection: 3,
  history: 5,
  validation: 7,
  'row-counter': 1,
};

export default {
  featureId: 'GRID-A01-F19',
  title: 'Plugin engine and registration',
  description:
    'Register plugins with dependencies and lifecycle hooks, and see the resolved order.',
  expectedBehavior:
    'Toggling a plugin updates the resolved order. A missing dependency or a plugin that others depend on produces a clear error. The runtime-registered row-counter plugin appears and writes to the footer.',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'definePlugin',
      description: 'Validates a plugin manifest and its hooks.',
    },
    {
      kind: 'Option',
      name: 'plugins',
      description: 'Plugins registered at creation in dependency order.',
    },
    {
      kind: 'Method',
      name: 'registerPlugin',
      description: 'Registers a plugin at runtime and runs its setup hook.',
    },
    {
      kind: 'Method',
      name: 'unregisterPlugin',
      description: 'Runs teardown. Rejected while other plugins depend on it.',
    },
    {
      kind: 'Event',
      name: 'plugin:registered',
      description: 'Reports the ID and version of a registered plugin.',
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
    const defs = {
      sorting: definePlugin<Item>({ id: 'sorting', version: '1.0.0' }),
      filtering: definePlugin<Item>({ id: 'filtering', version: '1.0.0' }),
      selection: definePlugin<Item>({ id: 'selection', version: '1.0.0' }),
      history: definePlugin<Item>({
        id: 'history',
        version: '1.0.0',
        dependsOn: ['selection'],
        keybindings: [{ key: 'Ctrl+Z', description: 'Undo' }],
      }),
      validation: definePlugin<Item>({
        id: 'validation',
        version: '1.0.0',
        dependsOn: ['filtering'],
      }),
    };
    const grid = createPeopleGrid(500, {
      plugins: [defs.sorting, defs.selection],
    });
    const demo = mountGridDemo(target, { grid });
    const footer = demo.output('Plugin footer', '', 'Plugin footer');
    const rowCounter = definePlugin<Item>({
      id: 'row-counter',
      version: '1.0.0',
      setup(ctx) {
        ctx.subscribe(
          (state) => state.rows.length,
          (count) => {
            footer.value = `Rows: ${count}`;
          },
          { fireImmediately: true },
        );
        ctx.onCleanup(() => {
          footer.value = '';
        });
      },
    });
    const alert = doc.createElement('p');
    alert.setAttribute('role', 'alert');
    alert.hidden = true;
    const order = doc.createElement('ol');
    order.setAttribute('aria-label', 'Resolved plugin order');
    const bar = doc.createElement('progress');
    bar.setAttribute('aria-label', 'Estimated bundle size');
    bar.max = 30;
    const size = doc.createElement('output');
    size.setAttribute('aria-label', 'Estimated bundle');
    const registry = demo.box('Plugins');
    registry.append(alert, order, bar, size);
    const refresh = () => {
      const infos = grid.getPlugins();
      order.replaceChildren(
        ...infos.map((info) => {
          const li = doc.createElement('li');
          li.textContent = `${info.id}@${info.version}`;
          return li;
        }),
      );
      const total = infos.reduce((sum, info) => sum + (sizes[info.id] ?? 2), 0);
      bar.value = total;
      size.value = ` Estimated bundle: ${total} kB`;
    };
    const show = (error: unknown) => {
      alert.textContent =
        error instanceof Error ? error.message : String(error);
      alert.hidden = false;
    };
    for (const name of names) {
      const box = demo.toggle(
        name,
        name === 'sorting' || name === 'selection',
        (checked) => {
          alert.hidden = true;
          const run = checked
            ? grid.registerPlugin(defs[name])
            : grid.unregisterPlugin(name);
          void run.then(refresh, (error: unknown) => {
            box.checked = !checked;
            show(error);
          });
        },
      );
    }
    demo.button("Register custom 'row-counter' plugin", () => {
      alert.hidden = true;
      void grid.registerPlugin(rowCounter).then(refresh, show);
    });
    refresh();
  },
} satisfies Example;
