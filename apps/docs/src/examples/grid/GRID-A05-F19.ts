import { toLinq } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { createPeopleGrid, mountGridDemo } from './_demo/index.js';
import { peopleColumnMap, requestFromGrid } from './_demo/translator-state.js';

const source = `const { lambda, constants, orderBy } = toLinq({ request }, { columnMap: { Name: "Name", Age: "Age" } });`;

export default {
  featureId: 'GRID-A05-F19',
  title: 'Reference LINQ / IQueryable translator',
  description:
    'The AST becomes a lambda with named constants and an ordering chain.',
  expectedBehavior:
    'The lambda updates with the query; constants are listed as named parameters, never inlined.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'toLinq',
      description:
        'Emits the lambda form of the expression tree the .NET package builds.',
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
    let collation = false;
    const lambda = demo.code('Lambda');
    const constants = demo.output('Constants', '', 'Translator');
    function refresh() {
      const r = toLinq(
        { request: requestFromGrid(grid, filters) },
        {
          columnMap: {
            Name: 'Name',
            Age: 'Age',
            Company: 'Company',
            Registered: 'Registered',
          },
          caseInsensitive: collation ? 'collation' : 'tolower',
        },
      );
      lambda.textContent = `${r.lambda}\n${r.orderBy.join('.')}\nSkip(${r.skip}).Take(${r.take})`;
      constants.value = JSON.stringify(r.constants);
    }
    demo.toggle('Case-insensitive collation strategy', false, (on) => {
      collation = on;
      refresh();
    });
    refresh();
  },
} satisfies Example;
