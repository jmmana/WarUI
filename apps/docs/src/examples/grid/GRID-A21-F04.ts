import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';
import {
  createDemoBridges,
  createDemoKit,
  createStateGrid,
  type FilterModelHolder,
} from './_demo/state-demo.js';

const source = `kit.setState({ grouping: ["company"], aggregation: { age: "median" } });`;

export default {
  featureId: 'GRID-A21-F04',
  title: 'Grouping, aggregation and pivot state',
  description:
    'Grouping is an ordered id list, aggregations are stored by registered name, and pivot is plain data.',
  expectedBehavior:
    'An unregistered aggregation name falls back with a warning; registering it later makes the same state restore cleanly.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'setState',
      description:
        'Restores grouping and aggregation names; unknown names warn.',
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
    const grid = createStateGrid();
    const demo = mountGridDemo(target, { grid });
    const holder: FilterModelHolder = { model: {}, quick: '' };
    const kitBridges = createDemoBridges();
    void kitBridges;
    const kit = createDemoKit(grid, holder, { bridges: kitBridges.bridges });
    void kit;
    const json = demo.code('Grouping, aggregation and pivot');
    const result = demo.output('Restore result', '', 'Restore');
    const show = () => {
      const s = kit.getState({ include: ['grouping', 'aggregation', 'pivot'] });
      json.textContent = JSON.stringify(
        { grouping: s.grouping, aggregation: s.aggregation, pivot: s.pivot },
        null,
        1,
      );
    };
    demo.button('Group by company', () => {
      grid.setGroupBy(['company']);
      show();
    });
    demo.button('Restore with median aggregation', () => {
      const r = kit.setState(
        {
          grouping: ['company'],
          aggregation: { age: 'median' },
          pivot: {
            pivotMode: true,
            pivotColumns: ['company'],
            valueColumns: ['age'],
          },
        },
        { include: ['grouping', 'aggregation', 'pivot'] },
      );
      result.value = r.issues.map((i) => i.code).join(',') || 'No issues';
      show();
    });
    demo.button('Register median', () => {
      kitBridges.registered.push('median');
      result.value = 'median registered';
    });
    show();
  },
} satisfies Example;
