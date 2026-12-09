import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';
import { createCommandDemo, pretty } from './_demo/command-demo.js';

const source = `kit.ai.setBoundary({ columns: ["name"], maxRows: 3, maskers: { name: () => "***" } });`;

export default {
  featureId: 'GRID-A27-F07',
  title: 'Explicit data boundaries',
  description:
    'Only listed columns and a capped number of rows can leave the grid; maskers replace raw values.',
  expectedBehavior:
    'By default no cell values are shared; adding a column and rows shows them in the context, masked when a masker is on.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'ai.setBoundary',
      description: 'Changes the boundary; the next request uses it.',
    },
    {
      kind: 'Function',
      name: 'ai.getBoundary',
      description: 'Returns the shared columns.',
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
    let calls = 0;
    let delay = 0;
    let confirmations = 0;
    void calls;
    void delay;
    void confirmations;
    const { grid, kit } = createCommandDemo({ ai: { enabled: true } });
    const demo = mountGridDemo(target, { grid });
    void pretty;
    const json = demo.code('Context payload');
    const shared = demo.output('Shared columns', '', 'Boundary');
    const state = { columns: [] as string[], maxRows: 0, mask: false };
    const apply = () => {
      kit.ai.setBoundary({
        columns: state.columns,
        maxRows: state.maxRows,
        maskers: state.mask ? { name: () => '***' } : {},
      });
      shared.value = kit.ai.getBoundary().sharedColumns.join(',') || 'none';
      json.textContent = kit.ai.buildContext('what is here?').json;
    };
    demo.toggle('Share name column', false, (on) => {
      state.columns = on ? ['name', 'age'] : [];
      apply();
    });
    demo.select(
      'Rows shared',
      [
        ['0', '0'],
        ['2', '2'],
        ['5', '5'],
      ],
      (v) => {
        state.maxRows = Number(v);
        apply();
      },
    );
    demo.toggle('Mask names', false, (on) => {
      state.mask = on;
      apply();
    });
    apply();
  },
} satisfies Example;
