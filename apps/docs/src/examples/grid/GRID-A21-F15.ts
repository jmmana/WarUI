import { createLocalStorageAdapter } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';
import {
  createDemoKit,
  createStateGrid,
  type FilterModelHolder,
} from './_demo/state-demo.js';

const source = `const adapter = createLocalStorageAdapter({ key: "grid", namespace: "orders" });
await adapter.save("grid", serializeState(kit.getState()));`;

export default {
  featureId: 'GRID-A21-F15',
  title: 'Storage adapter interface and local storage adapter',
  description:
    'A Promise-based adapter namespaces keys and falls back to memory when storage is blocked.',
  expectedBehavior:
    'Save and Load round trip through localStorage; with blocked storage a warning is shown and memory is used.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createLocalStorageAdapter',
      description:
        'Namespaced adapter with memory fallback and optional cross-tab sync.',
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
    const result = demo.output('Adapter result', '', 'Storage');
    const warnings = demo.log('Adapter warnings');
    let blocked = false;
    const broken = {
      getItem: () => {
        throw new Error('denied');
      },
      setItem: () => {
        throw new Error('denied');
      },
      removeItem: () => {
        throw new Error('denied');
      },
      key: () => null,
      length: 0,
    } as unknown as Storage;
    const make = () =>
      createLocalStorageAdapter({
        key: 'grid',
        namespace: 'warui-demo-a21-f15',
        ...(blocked && { storage: broken }),
        onWarning: (m) => warnings.add(m),
      });
    demo.toggle('Simulate blocked storage', false, (on) => {
      blocked = on;
    });
    demo.button('Save state', async () => {
      await make().save('grid', JSON.stringify(kit.getState()));
      result.value = 'Saved';
    });
    demo.button('Load state', async () => {
      const text = await make().load('grid');
      if (!text) {
        result.value = 'Nothing stored';
        return;
      }
      result.value = kit.setState(JSON.parse(text)).applied
        ? 'Loaded'
        : 'Rejected';
    });
  },
} satisfies Example;
