import { authorizeQuery } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { createPeopleGrid, mountGridDemo } from './_demo/index.js';
import { peopleColumnMap, requestFromGrid } from './_demo/translator-state.js';

const source = `const r = authorizeQuery(request, policy, principal);
if (r.ok) run(toSql({ request: r.request }, options));`;

export default {
  featureId: 'GRID-A05-F22',
  title: 'Server-side authorization and policy injection',
  description:
    'Client ASTs are untrusted: validate, check field permissions, then AND mandatory policy predicates.',
  expectedBehavior:
    'The effective AST always contains the tenant predicate. Filtering on a forbidden field returns FORBIDDEN_FIELD.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'authorizeQuery',
      description:
        'Validates, checks field permissions and injects policy predicates.',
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
    let admin = false;
    let forbidden = false;
    const effective = demo.code('Effective AST');
    const verdict = demo.output('Authorization result', '', 'Server');
    const policy = {
      fieldPermissions: (p: { admin: boolean }) =>
        p.admin
          ? ['Name', 'Age', 'Company', 'Registered']
          : ['Name', 'Age', 'Registered'],
      policyPredicates: () => [
        {
          type: 'condition' as const,
          field: 'Company',
          operator: 'eq' as const,
          value: 'Tenant A',
        },
      ],
    };
    function refresh() {
      let req = requestFromGrid(grid, filters);
      if (forbidden)
        req = {
          ...req,
          filterModel: {
            type: 'condition',
            field: 'Company',
            operator: 'eq',
            value: 'Tenant B',
          },
        };
      const r = authorizeQuery(req, policy, { admin });
      verdict.value = r.ok ? 'Authorized' : r.code;
      effective.textContent = r.ok
        ? JSON.stringify(r.request.filterModel, null, 2)
        : r.message;
    }
    demo.select(
      'Principal',
      [
        ['user', 'Tenant A user'],
        ['admin', 'Tenant A admin'],
      ],
      (v) => {
        admin = v === 'admin';
        refresh();
      },
    );
    demo.toggle('Filter on a forbidden field', false, (on) => {
      forbidden = on;
      refresh();
    });
    refresh();
  },
} satisfies Example;
