import { createStateKit } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';
import {
  createDemoKit,
  createStateGrid,
  type FilterModelHolder,
} from './_demo/state-demo.js';

const source = `const report = kit.validateState(input);
kit.setState(input, { strict: true });`;

export default {
  featureId: 'GRID-A21-F11',
  title: 'State validation and stale reference reconciliation',
  description:
    'validateState reports stable issue codes; strict mode applies nothing when any issue exists.',
  expectedBehavior:
    'Strict mode leaves the grid unchanged and lists the issue codes; lenient mode applies what is valid.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'validateState',
      description: 'Returns a RestoreReport without applying.',
    },
    {
      kind: 'Function',
      name: 'setState',
      description: 'strict applies nothing when issues exist.',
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
    let strict = true;
    const result = demo.output('Validation result', '', 'Validation');
    const input = {
      columns: [
        { id: 'name', order: 0, width: 9999 },
        { id: 'ghost', order: 1 },
      ],
    };
    demo.toggle('Strict mode', true, (on) => {
      strict = on;
    });
    demo.button('Validate only', () => {
      result.value = kit
        .validateState(input)
        .issues.map((i) => i.code)
        .join(',');
    });
    demo.button('Apply state with issues', () => {
      const r = kit.setState(input, { strict });
      result.value = `${r.applied ? 'applied' : 'not applied'}: ${r.issues.map((i) => i.code).join(',')}`;
    });
  },
} satisfies Example;
