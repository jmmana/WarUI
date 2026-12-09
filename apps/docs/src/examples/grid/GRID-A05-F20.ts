import { toOData } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { createPeopleGrid, mountGridDemo } from './_demo/index.js';
import { peopleColumnMap, requestFromGrid } from './_demo/translator-state.js';

const source = `const { options, query } = toOData({ request }, { columnMap, applySupport: true, supportsIn: false });`;

export default {
  featureId: 'GRID-A05-F20',
  title: 'Reference OData translator',
  description:
    'The AST becomes OData v4 system query options with typed literals.',
  expectedBehavior:
    'Strings are single-quoted with doubled quotes; with in-support off, in becomes an or-chain.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'toOData',
      description:
        'Emits $filter, $orderby, $top, $skip and $apply, each URL-encoded separately.',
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
    const grid = createPeopleGrid(500);
    const demo = mountGridDemo(target, { grid });
    const filters = { name: '', minAge: 0, limit: 25 };
    demo.input('Name contains', { type: 'search' }, (t) => {
      filters.name = t;
      refresh();
    });
    demo.select(
      'Minimum age',
      [
        ['0', 'any'],
        ['30', '30'],
        ['40', '40'],
      ],
      (v) => {
        filters.minAge = Number(v);
        refresh();
      },
    );
    grid.on('sortChanged', () => refresh());
    let inOp = true;
    const options = demo.code('OData options');
    const query = demo.output('Encoded query', '', 'Translator');
    function refresh() {
      const r = toOData(
        { request: requestFromGrid(grid, filters) },
        { columnMap: peopleColumnMap, supportsIn: inOp },
      );
      options.textContent = Object.entries(r.options)
        .map(([k, v]) => `${k}=${v}`)
        .join('\n');
      query.value = r.query;
    }
    demo.toggle("Server supports 'in' operator", true, (on) => {
      inOp = on;
      refresh();
    });
    refresh();
  },
} satisfies Example;
