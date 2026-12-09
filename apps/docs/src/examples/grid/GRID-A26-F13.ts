import { createPluginHost } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import {
  createPeopleGrid,
  mountGridDemo,
  mountGridView,
} from './_demo/index.js';

const source = `const host = createPluginHost(grid);
await host.registerPlugin({ id: "audit", version: "1.0.0", setup(ctx) { ctx.on("sortChanged", log); } });`;

export default {
  featureId: 'GRID-A26-F13',
  title: 'Plugin registration and lifecycle',
  description:
    'Plugins register once, run setup and teardown, and a duplicate registration is a logged no-op.',
  expectedBehavior:
    'Registering twice logs a warning; unregistering reports the plugin as disposed.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createPluginHost',
      description: 'Plugin registration with status, retry and dispose.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript module for Blazor interop\n' + source,
  },
  render(target) {
    const grid = createPeopleGrid(500);
    const demo = mountGridDemo(target, {
      grid,
      label: 'First grid',
      height: 260,
    });
    const second = createPeopleGrid(500);
    mountGridView(demo.box('Second grid'), second, {
      label: 'Second grid',
      height: 220,
    });
    void second;
    const log = demo.log('Plugin log');
    const status = demo.output('Plugin status', 'not registered', 'Plugins');
    const host = createPluginHost(grid, { warn: (m) => log.add(m) });
    const plugin = {
      id: 'audit',
      version: '1.0.0',
      setup: (ctx: { on: (e: 'sortChanged', l: () => void) => void }) => {
        ctx.on('sortChanged', () => log.add('audit saw a sort'));
      },
    };
    demo.button('Register plugin', async () => {
      await host.registerPlugin(plugin as never);
      status.value = host.getPluginStatus('audit') ?? 'none';
    });
    demo.button('Register plugin again', async () => {
      await host.registerPlugin(plugin as never);
    });
    demo.button('Unregister plugin', async () => {
      await host.disposePlugin('audit');
      status.value = host.getPluginStatus('audit') ?? 'none';
    });
  },
} satisfies Example;
