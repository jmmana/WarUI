import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';
import {
  createDemoBridges,
  createDemoKit,
  createStateGrid,
  type FilterModelHolder,
} from './_demo/state-demo.js';

const source = `kit.setState({ pinning: { columns: { left: ["name"], right: [] }, rows: { top: ["1"], bottom: [] } } });`;

export default {
  featureId: 'GRID-A21-F05',
  title: 'Pinning state for columns and rows',
  description:
    'Column pins are left and right id arrays; row pins need stable ids and stale ids are dropped.',
  expectedBehavior:
    'Pinning a column to both sides keeps the left pin and reports a conflict; stale pinned rows are dropped.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'setState',
      description:
        'Restores column and row pinning with conflict and stale-id handling.',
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
    const json = demo.code('Pinning slice');
    const result = demo.output('Pinning result', '', 'Pinning');
    const show = () => {
      json.textContent = JSON.stringify(
        kit.getState({ include: ['pinning'] }).pinning,
        null,
        1,
      );
    };
    demo.button('Pin name left', () => {
      const r = kit.setState(
        {
          pinning: {
            columns: { left: ['name'], right: [] },
            rows: { top: ['1'], bottom: [] },
          },
        },
        { include: ['pinning'] },
      );
      result.value = r.issues.map((i) => i.code).join(',') || 'No issues';
      show();
    });
    demo.button('Pin name to both sides', () => {
      const r = kit.setState(
        { pinning: { columns: { left: ['name'], right: ['name', 'age'] } } },
        { include: ['pinning'] },
      );
      result.value = r.issues.map((i) => i.code).join(',') || 'No issues';
      show();
    });
    demo.button('Pin a stale row', () => {
      const r = kit.setState(
        {
          pinning: {
            columns: { left: [], right: [] },
            rows: { top: ['1', '99999'], bottom: [] },
          },
        },
        { include: ['pinning'] },
      );
      result.value = r.issues.map((i) => i.code).join(',') || 'No issues';
      show();
    });
    show();
  },
} satisfies Example;
