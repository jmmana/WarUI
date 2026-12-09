import { toSql } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { createPeopleGrid, mountGridDemo } from './_demo/index.js';
import { peopleColumnMap, requestFromGrid } from './_demo/translator-state.js';

const source = `const { text, params } = toSql({ request }, { sqlDialect: "postgres", columnMap, tableSource: "people" });
await db.query(text, params);`;

export default {
  featureId: 'GRID-A05-F17',
  title: 'Reference parameterized SQL translator',
  description:
    'The request becomes SQL text with placeholders and a separate ordered parameter list.',
  expectedBehavior:
    'The SQL panel shows placeholders and the parameter output lists the typed values. Switching dialect changes quoting and paging only.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'toSql',
      description:
        'Translates a validated request to parameterized SQL for postgres, mssql, mysql or sqlite.',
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
    let dialect: 'postgres' | 'mssql' | 'mysql' | 'sqlite' = 'postgres';
    let paging = true;
    const sql = demo.code('SQL text');
    const params = demo.output('Parameters', '', 'Translator');
    function refresh() {
      const r = toSql(
        { request: requestFromGrid(grid, filters) },
        {
          sqlDialect: dialect,
          columnMap: peopleColumnMap,
          tableSource: 'public.people',
          includePaging: paging,
        },
      );
      sql.textContent = r.text;
      params.value = JSON.stringify(r.params);
    }
    demo.select(
      'Dialect',
      [
        ['postgres', 'PostgreSQL'],
        ['mssql', 'SQL Server'],
        ['mysql', 'MySQL'],
        ['sqlite', 'SQLite'],
      ],
      (v) => {
        dialect = v as typeof dialect;
        refresh();
      },
    );
    demo.toggle('Include paging', true, (on) => {
      paging = on;
      refresh();
    });
    refresh();
  },
} satisfies Example;
