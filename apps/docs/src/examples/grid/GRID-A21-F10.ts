import { createStateKit } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';
import {
  createDemoKit,
  createStateGrid,
  type FilterModelHolder,
} from './_demo/state-demo.js';

const source = `kit.setState(state, { include: ["columns"], mode: "replace" });`;

export default {
  featureId: 'GRID-A21-F10',
  title: 'Partial state restore and slice selection',
  description: 'Restore only chosen slices in merge or replace mode.',
  expectedBehavior:
    'Merge keeps untouched slices; replace resets the others to their initial state.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'setState',
      description: 'Accepts include, exclude and mode merge or replace.',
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
    let mode: 'merge' | 'replace' = 'merge';
    const result = demo.output('Partial restore result', '', 'Partial');
    demo.select(
      'Mode',
      [
        ['merge', 'Merge'],
        ['replace', 'Replace'],
      ],
      (v) => {
        mode = v as typeof mode;
      },
    );
    demo.button('Apply columns only', () => {
      kit.setState(
        { columns: [{ id: 'name', order: 0, width: 120 }] },
        { include: ['columns'], mode },
      );
      result.value = `${mode}: sort entries ${grid.getSortModel().length}`;
    });
  },
} satisfies Example;
