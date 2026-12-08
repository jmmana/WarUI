import { createStateKit } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';
import {
  createDemoKit,
  createStateGrid,
  type FilterModelHolder,
} from './_demo/state-demo.js';

const source = `kit.isStateDirty();
kit.setBaselineState();
kit.resetState();`;

export default {
  featureId: 'GRID-A21-F13',
  title: 'Reset to default and dirty detection',
  description:
    'Compare the current state with a baseline and reset to the initial state.',
  expectedBehavior:
    'Changing the grid marks it dirty; Set baseline clears it; Reset restores the initial layout.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'isStateDirty',
      description: 'True when the state differs from the baseline.',
    },
    {
      kind: 'Function',
      name: 'resetState',
      description: 'Restores the initial state for the chosen slices.',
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
    const dirty = demo.output('Dirty state', 'Clean', 'Dirty');
    const update = () => {
      dirty.value = kit.isStateDirty() ? 'Dirty' : 'Clean';
    };
    kit.dispose();
    kit = createDemoKit(grid, holder, { onStateChange: update });
    grid.on('sortChanged', () => queueMicrotask(update));
    demo.button('Set baseline', () => {
      kit.setBaselineState();
      update();
    });
    demo.button('Reset to default', () => {
      kit.resetState();
      queueMicrotask(update);
    });
  },
} satisfies Example;
