import {
  createOperatorRegistry,
  createServerRowRequest,
  toOData,
  toSql,
  TranslationError,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { createPeopleGrid, mountGridDemo } from './_demo/index.js';
import { peopleColumnMap } from './_demo/translator-state.js';

const source = `const registry = createOperatorRegistry();
registry.registerOperator({ name: "geo:withinRadius", valueSchema, evaluate, translators: { sql: (b, a) => 'ST_DWithin(' + b.column + ', ST_MakePoint(' + b.bind(a[1]) + ', ' + b.bind(a[0]) + '), ' + b.bind(a[2]) + ')' } });
toSql({ request, custom: [{ operator: "geo:withinRadius", field: "Age", args: [1, 2, 3] }] }, { sqlDialect, columnMap, tableSource, operators: registry });`;

export default {
  featureId: 'GRID-A05-F24',
  title: 'Custom operators and translator extensions',
  description:
    'A namespaced custom operator declares a value schema and per-backend translators that can only bind parameters.',
  expectedBehavior:
    'SQL output uses a function call with bound parameters. A missing implementation shows OPERATOR_UNSUPPORTED_BY_TRANSLATOR.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'registerOperator',
      description:
        'Per-instance, namespaced registration with a typed value schema.',
    },
    {
      kind: 'Function',
      name: 'toSql',
      description: 'Accepts custom predicates through the operators option.',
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
    let withSql = true;
    let withOData = false;
    let backend: 'sql' | 'odata' = 'sql';
    const out = demo.output('Translation result', '', 'Operator');
    const text = demo.code('Translated text');
    const run = () => {
      const registry = createOperatorRegistry();
      registry.registerOperator({
        name: 'geo:withinRadius',
        valueSchema: [
          { name: 'lat', type: 'number' },
          { name: 'lon', type: 'number' },
          { name: 'km', type: 'number' },
        ],
        evaluate: () => true,
        translators: {
          ...(withSql && {
            sql: (
              b: { bind: (v: never) => string; column: string },
              a: readonly unknown[],
            ) =>
              `ST_DWithin(${b.column}, ST_MakePoint(${b.bind(a[1] as never)}, ${b.bind(a[0] as never)}), ${b.bind(a[2] as never)})`,
          }),
          ...(withOData && {
            odata: (
              b: { path: string; literal: (v: never) => string },
              a: readonly unknown[],
            ) =>
              `geo.distance(${b.path},geography'POINT(${b.literal(a[1] as never)} ${b.literal(a[0] as never)})') le ${b.literal(a[2] as never)}`,
          }),
        },
      });
      const input = {
        request: createServerRowRequest({}),
        custom: [
          {
            operator: 'geo:withinRadius',
            field: 'Age',
            args: [10.5, 20.25, 5],
          },
        ],
      };
      try {
        if (backend === 'sql') {
          const r = toSql(input, {
            sqlDialect: 'postgres',
            columnMap: peopleColumnMap,
            tableSource: 'public.people',
            includePaging: false,
            operators: registry,
          });
          text.textContent = `${r.text}\n${JSON.stringify(r.params)}`;
        } else
          text.textContent =
            toOData(input, { columnMap: peopleColumnMap, operators: registry })
              .options.$filter ?? '';
        out.value = 'Translated';
      } catch (e) {
        text.textContent = '';
        out.value = e instanceof TranslationError ? e.code : 'error';
      }
    };
    demo.select(
      'Translator',
      [
        ['sql', 'SQL'],
        ['odata', 'OData'],
      ],
      (v) => {
        backend = v as typeof backend;
        run();
      },
    );
    demo.toggle('Register SQL implementation', true, (on) => {
      withSql = on;
      run();
    });
    demo.toggle('Register OData implementation', false, (on) => {
      withOData = on;
      run();
    });
    run();
  },
} satisfies Example;
