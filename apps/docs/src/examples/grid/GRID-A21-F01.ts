import { createStateKit } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';
import {
  createDemoKit,
  createStateGrid,
  type FilterModelHolder,
} from './_demo/state-demo.js';

const source = `const state = kit.getState();
const other = createStateKit(freshGrid);
other.setState(state);`;

export default {
  featureId: 'GRID-A21-F01',
  title: 'Get and set grid state round trip',
  description:
    'Capture the grid state as plain JSON, mount a fresh grid and apply it.',
  expectedBehavior:
    'The restored grid shows the same sort and column widths. Applying the state to the same grid changes nothing.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'getState',
      description: 'Returns plain JSON for the included slices.',
    },
    {
      kind: 'Function',
      name: 'setState',
      description: 'Applies a state once and reports through onStateRestored.',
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
    const json = demo.code('Captured state');
    const result = demo.output('Restore result', '', 'State');
    let captured: unknown;
    demo.button('Capture state', () => {
      captured = kit.getState();
      json.textContent = JSON.stringify(captured, null, 2);
      result.value = 'Captured';
    });
    demo.button('Remount with defaults', () => {
      remount();
      result.value = 'Fresh grid';
    });
    demo.button('Apply captured state', () => {
      if (!captured) {
        result.value = 'Capture first';
        return;
      }
      const r = kit.setState(captured);
      result.value = r.applied
        ? `Restored (${r.issues.length} issues)`
        : 'Rejected';
    });
    demo.button('Apply to same grid', () => {
      const before = grid.getState().version;
      kit.setState(kit.getState());
      result.value =
        grid.getState().version === before ? 'No change' : 'Changed';
    });
  },
} satisfies Example;
