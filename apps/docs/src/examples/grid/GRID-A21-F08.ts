import {
  serializeState,
  getStateHash,
  stateEquals,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';
import {
  createDemoKit,
  createStateGrid,
  type FilterModelHolder,
} from './_demo/state-demo.js';

const source = `const text = serializeState(kit.getState());
const hash = getStateHash(kit.getState());`;

export default {
  featureId: 'GRID-A21-F08',
  title: 'Deterministic canonical serialization',
  description:
    'The same logical state always serializes to the same text and hash, whatever the key order.',
  expectedBehavior:
    'Shuffling key order leaves the hash unchanged; omitDefaults drops empty slices.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'serializeState',
      description:
        'Lexicographic keys; set-like arrays sorted, order-significant arrays kept.',
    },
    {
      kind: 'Function',
      name: 'getStateHash',
      description: 'SHA-256 of the canonical text.',
    },
    {
      kind: 'Function',
      name: 'stateEquals',
      description: 'Compares canonical forms.',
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
    const text = demo.code('Canonical text');
    const hash = demo.output('State hash', '', 'Canonical');
    const same = demo.output('Shuffled equality', '', 'Canonical');
    let omit = false;
    const show = () => {
      const s = kit.getState();
      text.textContent = serializeState(s, { omitDefaults: omit });
      hash.value = getStateHash(s);
      const shuffled = Object.fromEntries(
        Object.entries(s).reverse(),
      ) as typeof s;
      same.value = stateEquals(s, shuffled) ? 'Equal' : 'Different';
    };
    grid.on('sortChanged', show);
    demo.toggle('Omit defaults', false, (on) => {
      omit = on;
      show();
    });
    show();
  },
} satisfies Example;
