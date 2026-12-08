import { evaluateGroups, validateGroupSpec } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { createPeopleGrid, mountGridDemo } from './_demo/index.js';
import { astFromGrid } from './_demo/query-state.js';

const source = `const v = validateGroupSpec({ groupBy: [{ field: "company" }], aggregates: [{ aggFn: "avg", field: "age", aggAlias: "avg_age" }] }, fields);
const rows = evaluateGroups(data, v.spec);`;

export default {
  featureId: 'GRID-A05-F06',
  title: 'Group and aggregate nodes',
  description:
    'Group keys and typed aggregates are validated and evaluated in filter, group, aggregate order.',
  expectedBehavior:
    'Aggregate functions are limited by field type; aliases are unique; date buckets apply to date fields only.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'validateGroupSpec',
      description: 'Checks type compatibility, aliases and date buckets.',
    },
    {
      kind: 'Function',
      name: 'evaluateGroups',
      description: 'Reference evaluator with a dedicated null group.',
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
    const fields = {
      company: 'text',
      age: 'number',
      registered: 'date',
      name: 'text',
    } as const;
    let fn: 'sum' | 'avg' | 'min' | 'max' | 'count' | 'countDistinct' = 'avg';
    let field = 'age';
    let bucket: 'month' | 'year' | undefined;
    const result = demo.output('Group result', '', 'Groups');
    const json = demo.code('AST group nodes');
    const run = () => {
      const spec = {
        groupBy: [
          { field: 'registered', ...(bucket && { dateBucket: bucket }) },
        ],
        aggregates: [{ aggFn: fn, field, aggAlias: `${fn}_${field}` }],
      };
      const v = validateGroupSpec(spec, fields);
      json.textContent = JSON.stringify(spec, null, 2);
      if (!v.ok || !v.spec) {
        result.value = `Invalid: ${v.issues[0]?.message ?? ''}`;
        return;
      }
      const rows = grid
        .getVisibleRows()
        .map((r) => ({
          registered: String(r.registered ?? ''),
          age: Number(r.age),
        }));
      result.value = `${evaluateGroups(rows as never, v.spec).length} groups`;
    };
    demo.select(
      'Aggregate function',
      ['sum', 'avg', 'min', 'max', 'count', 'countDistinct'].map(
        (x) => [x, x] as [string, string],
      ),
      (v) => {
        fn = v as typeof fn;
        run();
      },
    );
    demo.select(
      'Aggregate field',
      [
        ['age', 'age'],
        ['name', 'name'],
      ],
      (v) => {
        field = v;
        run();
      },
    );
    demo.select(
      'Date bucket',
      [
        ['', 'none'],
        ['month', 'month'],
        ['year', 'year'],
      ],
      (v) => {
        bucket = (v || undefined) as typeof bucket;
        run();
      },
    );
    run();
  },
} satisfies Example;
