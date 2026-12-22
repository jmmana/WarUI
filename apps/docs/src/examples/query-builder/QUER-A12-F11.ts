import type { Example } from '../../lib/examples.js';
import {
  toSql,
  type SqlDialect,
} from '@warlockcode/warui-core/query-builder/to-sql';
import {
  PEOPLE_FIELDS,
  renderQueryBuilder,
  queryBuilderSources,
} from '../../lib/query-builder-example.js';

const example: Example = {
  featureId: 'QUER-A12-F11',
  title: 'Parameterised SQL',
  description:
    'toSql returns a WHERE condition with placeholders and the values apart. User text never enters the statement, and only configured fields become identifiers.',
  expectedBehavior:
    'Switching the dialect changes quoting and placeholders; the values stay in their own array.',
  element: 'war-query-builder',
  status: 'stable',
  controls: [
    {
      name: 'dialect',
      label: 'Dialect',
      type: 'select',
      default: 'postgres',
      options: ['postgres', 'mssql', 'mysql', 'sqlite'].map((value) => ({
        value,
        label: value,
      })),
    },
  ],
  sources: queryBuilderSources(
    '',
    "const { text, values } = toSql(builder.value, { fields, dialect: 'postgres' });",
  ),
  async render(target, values) {
    const dialect = String(values.dialect) as SqlDialect;
    await renderQueryBuilder(target, {}, (query) => {
      const sql = toSql(query, { fields: PEOPLE_FIELDS, dialect });
      return `WHERE ${sql.text || '1 = 1'}\nvalues: ${JSON.stringify(sql.values)}`;
    });
  },
};

export default example;
