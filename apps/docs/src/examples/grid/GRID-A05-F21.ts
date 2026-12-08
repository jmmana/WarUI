import { toGraphQL } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { createPeopleGrid, mountGridDemo } from './_demo/index.js';
import { peopleColumnMap, requestFromGrid } from './_demo/translator-state.js';

const source = `const { document, variables } = toGraphQL({ request }, { columnMap, rootField: "people", convention: "relay" });`;

export default {
  featureId: 'GRID-A05-F21',
  title: 'Reference GraphQL translator with variables',
  description:
    'Filter, sort and paging travel only as typed variables; the document stays constant.',
  expectedBehavior:
    'Editing filters changes only the variables panel. The document hash stays constant for a given convention.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'toGraphQL',
      description:
        'Builds a constant operation document and a variables object.',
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
    let convention: 'generic' | 'relay' = 'generic';
    const doc = demo.code('Operation document');
    const vars = demo.code('Variables');
    const hash = demo.output('Document hash', '', 'Translator');
    function refresh() {
      const r = toGraphQL(
        { request: requestFromGrid(grid, filters) },
        { columnMap: peopleColumnMap, rootField: 'people', convention },
      );
      doc.textContent = r.document;
      vars.textContent = JSON.stringify(r.variables, null, 2);
      hash.value = r.documentHash;
    }
    demo.select(
      'Convention',
      [
        ['generic', 'Generic input objects'],
        ['relay', 'Relay connection'],
      ],
      (v) => {
        convention = v as typeof convention;
        refresh();
      },
    );
    refresh();
  },
} satisfies Example;
