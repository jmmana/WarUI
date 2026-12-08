import {
  createAutoSave,
  createMemoryStorageAdapter,
  serializeState,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';
import {
  createDemoKit,
  createStateGrid,
  type FilterModelHolder,
} from './_demo/state-demo.js';

const source = `const auto = createAutoSave({ adapter, key: "grid", debounceMs: 500, getSerialized: () => serializeState(kit.getState()) });
grid.on("sortChanged", auto.notify);`;

export default {
  featureId: 'GRID-A21-F14',
  title: 'Debounced auto-save',
  description:
    'State is saved after a quiet period, one save at a time, skipping unchanged states.',
  expectedBehavior:
    'Several quick changes produce one save; Flush saves immediately.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createAutoSave',
      description: 'Debounced saver with maxWait, flush and error callback.',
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
    const log = demo.log('Auto-save log');
    const adapter = createMemoryStorageAdapter();
    let debounceMs = 600;
    let auto = createAutoSave({
      adapter,
      key: 'grid',
      debounceMs,
      getSerialized: () => serializeState(kit.getState()),
      onAutoSave: () => log.add('saved'),
    });
    const rebuild = () => {
      auto.dispose();
      auto = createAutoSave({
        adapter,
        key: 'grid',
        debounceMs,
        getSerialized: () => serializeState(kit.getState()),
        onAutoSave: () => log.add('saved'),
      });
    };
    grid.on('sortChanged', () => auto.notify());
    demo.select(
      'Debounce',
      [
        ['600', '600 ms'],
        ['100', '100 ms'],
      ],
      (v) => {
        debounceMs = Number(v);
        rebuild();
      },
    );
    demo.button('Flush now', () => {
      void auto.flush();
    });
  },
} satisfies Example;
