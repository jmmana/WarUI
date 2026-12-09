import { createPluginHost } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import {
  createPeopleGrid,
  mountGridDemo,
  mountGridView,
} from './_demo/index.js';

const source = `const host = createPluginHost(grid, { pluginErrorPolicy: "log" });
await host.registerPlugin(failing);
await host.retryPlugin("flaky");`;

export default {
  featureId: 'GRID-A26-F14',
  title: 'Plugin error isolation',
  description:
    'A failing plugin never stops the grid; status shows failed and a retry can recover.',
  expectedBehavior:
    'A plugin that throws is reported as failed while sorting still works; after fixing it, retry makes it active.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createPluginHost',
      description:
        'Error policies log, disable and throw (development only), with getPluginStatus and retryPlugin.',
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
    const log = demo.log('Plugin errors');
    const status = demo.output(
      'Flaky status',
      'not registered',
      'Plugin isolation',
    );
    let broken = true;
    let policy: 'log' | 'disable' | 'throw' = 'log';
    let host = createPluginHost(grid, { pluginErrorPolicy: policy });
    const rebuild = () => {
      host = createPluginHost(grid, { pluginErrorPolicy: policy });
      host.onPluginError((i) => log.add(`${i.pluginId} failed`));
    };
    rebuild();
    const flaky = {
      id: 'flaky',
      version: '1.0.0',
      setup: () => {
        if (broken) throw new Error('setup failed');
      },
    };
    demo.select(
      'Error policy',
      [
        ['log', 'log'],
        ['disable', 'disable'],
        ['throw', 'throw (development only)'],
      ],
      (v) => {
        policy = v as typeof policy;
        rebuild();
      },
    );
    demo.button('Register flaky plugin', async () => {
      await host.registerPlugin(flaky as never);
      status.value = host.getPluginStatus('flaky') ?? 'none';
    });
    demo.button('Fix the plugin', () => {
      broken = false;
    });
    demo.button('Retry flaky plugin', async () => {
      await host.retryPlugin('flaky');
      status.value = host.getPluginStatus('flaky') ?? 'none';
    });
  },
} satisfies Example;
