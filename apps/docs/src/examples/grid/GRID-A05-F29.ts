import {
  toJpa,
  generateClient,
  createServerRowRequest,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { createPeopleGrid, mountGridDemo } from './_demo/index.js';
import { requestFromGrid } from './_demo/translator-state.js';

const source = `const result = toJpa(request, { allowedFields, operators, keyField: "id", maxPageSize: 50 });
// Java: WarGridJpaAdapter.toPageable(...) / toSpecification(...) mirror this shape`;

export default {
  featureId: 'GRID-A05-F29',
  title: 'Spring Data JPA query adapter',
  description:
    'A reference translation to Pageable, Sort and a specification tree with typed errors and a generated client contract.',
  expectedBehavior:
    'Paging is stable with a key tiebreaker; unsupported fields and nodes return typed errors.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'toJpa',
      description:
        'Maps a request to Pageable and a predicate tree, or a typed error.',
    },
    {
      kind: 'Function',
      name: 'generateClient',
      description: 'Emits the typed client contract.',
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
    let size = 25;
    let unsupported = false;
    const contract = {
      allowedFields: ['Name', 'Age', 'Company', 'Id'],
      operators: ['eq', 'gte', 'contains'],
      keyField: 'Id',
      maxPageSize: 100,
    };
    const status = demo.output('Adapter result', '', 'JPA');
    const json = demo.code('Pageable and specification');
    const client = demo.code('Generated client');
    client.textContent = generateClient(contract);
    const run = () => {
      const base = requestFromGrid(grid, {
        name: filter,
        minAge: 0,
        limit: size,
      });
      const req = unsupported
        ? createServerRowRequest({
            filterModel: {
              type: 'condition',
              field: 'Age',
              operator: 'lt',
              value: 3,
            },
            endRow: size,
          })
        : base;
      const r = toJpa(req, contract);
      status.value = r.ok ? 'OK' : r.error.code;
      json.textContent = r.ok
        ? JSON.stringify(
            { pageable: r.pageable, specification: r.specification },
            null,
            2,
          )
        : r.error.message;
    };
    let filter = '';
    demo.select(
      'Page size',
      [
        ['10', '10'],
        ['25', '25'],
        ['50', '50'],
      ],
      (v) => {
        size = Number(v);
        run();
      },
    );
    demo.input('Name contains', { type: 'search' }, (t) => {
      filter = t;
      run();
    });
    demo.toggle('Submit unsupported operator', false, (on) => {
      unsupported = on;
      run();
    });
    grid.on('sortChanged', run);
    run();
  },
} satisfies Example;
