import { createStateKit } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';
import {
  createDemoKit,
  createStateGrid,
  type FilterModelHolder,
} from './_demo/state-demo.js';

const source = `kit.setState({ columns: [{ id: "name", order: 0, width: 9999 }] });`;

export default {
  featureId: 'GRID-A21-F02',
  title: 'Column state: order, width, visibility and flex',
  description:
    'Column entries carry id, order, width and hidden; restore clamps widths and appends nothing unknown.',
  expectedBehavior:
    'A width above the maximum is clamped and reported; an unknown column is dropped with a warning.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'setState',
      description: 'Clamps widths to min and max and reports each change.',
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
    const result = demo.output('Column restore result', '', 'Columns');
    const json = demo.code('Column slice');
    const show = () => {
      json.textContent = JSON.stringify(
        kit.getState({ include: ['columns'] }).columns,
        null,
        1,
      );
    };
    demo.button('Apply width 9999 to Name', () => {
      const r = kit.setState(
        { columns: [{ id: 'name', order: 0, width: 9999 }] },
        { include: ['columns'] },
      );
      result.value = r.issues.map((i) => i.code).join(',') || 'No issues';
      show();
    });
    demo.button('Apply unknown column', () => {
      const r = kit.setState(
        { columns: [{ id: 'ghost', order: 0 }] },
        { include: ['columns'] },
      );
      result.value = r.issues.map((i) => i.code).join(',') || 'No issues';
    });
    demo.button('Show column slice', show);
    show();
  },
} satisfies Example;
