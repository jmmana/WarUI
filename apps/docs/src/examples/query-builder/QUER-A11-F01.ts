import type { Example } from '../../lib/examples.js';
import { toPredicate } from '@warlockcode/warui-core/query-builder/to-predicate';
import {
  PEOPLE,
  PEOPLE_FIELDS,
  renderQueryBuilder,
  queryBuilderSources,
} from '../../lib/query-builder-example.js';

const example: Example = {
  featureId: 'QUER-A11-F01',
  title: 'Filter an array in memory',
  description:
    'toPredicate turns the query into a function for rows.filter, with the same rules as WarGrid filtering. It never evaluates code.',
  expectedBehavior: 'The matching people are listed again after every change.',
  element: 'war-query-builder',
  status: 'stable',
  controls: [],
  sources: queryBuilderSources(
    '',
    "builder.addEventListener('war-change', () => rows.filter(toPredicate(builder.value, { fields })));",
  ),
  async render(target, values) {
    void values;
    const config = { fields: PEOPLE_FIELDS };
    await renderQueryBuilder(target, {}, (query) => {
      const found = PEOPLE.filter(toPredicate(query, config));
      return `${found.length} of ${PEOPLE.length}: ${found.map((p) => p.name).join(', ')}`;
    });
  },
};

export default example;
