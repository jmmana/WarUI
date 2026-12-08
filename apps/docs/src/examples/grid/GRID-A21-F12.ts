import { createStateKit } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';
import {
  createDemoKit,
  createStateGrid,
  type FilterModelHolder,
} from './_demo/state-demo.js';

const source = `const kit = createStateKit(grid, { onStateChange: (e) => log(e.source, e.diff) });`;

export default {
  featureId: 'GRID-A21-F12',
  title: 'State change events with source and diff',
  description:
    'Changes in one task are coalesced into one event carrying changed slices, a JSON-patch diff and a source.',
  expectedBehavior:
    'Each sort or resize logs one event; suppressEvents hides an API restore.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'onStateChange',
      description: 'Coalesced event with changedSlices, diff and source.',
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
    let grid = createStateGrid();
    const demo = mountGridDemo(target, { grid });
    const holder: FilterModelHolder = { model: {}, quick: '' };
    let kit = createDemoKit(grid, holder);
    const remount = () => {
      kit.dispose();
      grid = createStateGrid();
      demo.setGrid(grid);
      holder.model = {};
      holder.quick = '';
      kit = createDemoKit(grid, holder);
    };
    void remount;
    const log = demo.log('State change log');
    kit.dispose();
    kit = createDemoKit(grid, holder, {
      onStateChange: (e) =>
        log.add(
          `${e.source} ${e.changedSlices.join(',')} ${JSON.stringify(e.diff).slice(0, 80)}`,
        ),
    });
    let suppress = false;
    demo.toggle('Suppress events on restore', false, (on) => {
      suppress = on;
    });
    demo.button('Apply width via API', () => {
      kit.setState(
        { columns: [{ id: 'name', order: 0, width: 140 }] },
        { include: ['columns'], suppressEvents: suppress, source: 'api' },
      );
    });
  },
} satisfies Example;
