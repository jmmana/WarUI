import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';
import {
  createDemoBridges,
  createDemoKit,
  createStateGrid,
  type FilterModelHolder,
} from './_demo/state-demo.js';

const source = `kit.setState({ pagination: { pageIndex: 99, pageSize: 25 } }); // clamped to the last page`;

export default {
  featureId: 'GRID-A21-F07',
  title: 'Pagination and scroll position anchoring',
  description:
    'Pagination stores pageIndex and pageSize; a page beyond the end is clamped; scroll is anchored to a row id.',
  expectedBehavior:
    'Going to page 99 clamps to the last page; the scroll slice shows an anchor row id and offset.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'setState',
      description: 'Clamps pageIndex to the last valid page.',
    },
    {
      kind: 'Function',
      name: 'getState',
      description: 'include viewport for the scroll anchor.',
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
    const json = demo.code('Pagination and scroll');
    const result = demo.output('Pagination result', '', 'Pagination');
    const show = () => {
      const s = kit.getState({ include: ['pagination', 'viewport'] });
      json.textContent = JSON.stringify(
        { pagination: s.pagination, scroll: s.viewport },
        null,
        1,
      );
    };
    let size = 25;
    demo.select(
      'Page size',
      [
        ['25', '25'],
        ['50', '50'],
        ['100', '100'],
      ],
      (v) => {
        size = Number(v);
      },
    );
    demo.button('Go to page 99', () => {
      const r = kit.setState(
        { pagination: { pageIndex: 99, pageSize: size } },
        { include: ['pagination'] },
      );
      result.value = r.issues.map((i) => i.code).join(',') || 'No issues';
      show();
    });
    demo.button('Capture scroll anchor', show);
    show();
  },
} satisfies Example;
