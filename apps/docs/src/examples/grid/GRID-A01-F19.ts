import { createGrid, definePlugin } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { action } from '../../lib/grid-demo.js';

interface Item {
  id: number;
  name: string;
}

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
    const footer = doc.createElement('output');
    footer.setAttribute('role', 'status');
    footer.setAttribute('aria-label', 'Plugin footer');
    const rowCounter = definePlugin<Item>({
      id: 'row-counter',
      version: '1.0.0',
      setup(ctx) {
        ctx.subscribe(
          (state) => state.rows.length,
          (count) => {
            footer.textContent = `Rows: ${count}`;
          },
          { fireImmediately: true },
        );
        ctx.onCleanup(() => {
          footer.textContent = '';
        });
      },
    });
    const grid = createGrid<Item>({
      batching: 'sync',
      rows: [
        { id: 1, name: 'Pencil' },
        { id: 2, name: 'Pen' },
        { id: 3, name: 'Marker' },
      ],
      columns: [
        { id: 'id', field: 'id' },
        { id: 'name', field: 'name' },
      ],
      plugins: [defs.sorting, defs.selection],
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
      size.textContent = ` Estimated bundle: ${total} kB`;
    };
    const show = (error: unknown) => {
      alert.textContent =
        error instanceof Error ? error.message : String(error);
      alert.hidden = false;
    };
    const labels = names.map((name) => {
      const box = doc.createElement('input');
      box.type = 'checkbox';
      box.checked = name === 'sorting' || name === 'selection';
      box.addEventListener('change', () => {
        alert.hidden = true;
        const run = box.checked
          ? grid.registerPlugin(defs[name])
          : grid.unregisterPlugin(name);
        void run.then(refresh, (error: unknown) => {
          box.checked = !box.checked;
          show(error);
        });
      });
      const label = doc.createElement('label');
      label.append(box, name);
      return label;
    });
    target.append(
      ...labels,
      action(doc, "Register custom 'row-counter' plugin", () => {
        alert.hidden = true;
        void grid.registerPlugin(rowCounter).then(refresh, show);
      }),
      alert,
      order,
      bar,
      size,
      footer,
    );
    refresh();
  },
} satisfies Example;
