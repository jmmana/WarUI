import type { Example } from '../../lib/examples.js';
import {
  renderQueryBuilder,
  queryBuilderSources,
} from '../../lib/query-builder-example.js';

const example: Example = {
  featureId: 'QUER-A03-F04',
  title: 'Operators by type, ranges and lists',
  description:
    'Text, number, date, boolean and list fields get the operators that fit them: between asks for two values, "is one of" for several, and "is empty" for none. Custom operators join the list.',
  expectedBehavior:
    'Changing the operator changes the editor and keeps the value where it still fits.',
  element: 'war-query-builder',
  status: 'stable',
  controls: [],
  sources: queryBuilderSources(
    '',
    "builder.operators = [{ name: 'even', label: 'is even', types: ['number'], arity: 'none', test: (v) => v % 2 === 0 }];",
  ),
  async render(target, values) {
    void values;
    await renderQueryBuilder(target, {
      operators: [
        {
          name: 'even',
          label: 'is even',
          types: ['number'],
          arity: 'none',
          test: (cell) => typeof cell === 'number' && cell % 2 === 0,
        },
      ],
      value: {
        join: 'and',
        items: [
          { field: 'age', op: 'inRange', value: 25, to: 45 },
          { field: 'joined', op: 'after', value: '2022-01-01' },
          { field: 'city', op: 'in', value: ['Cali'] },
          { field: 'age', op: 'even' },
        ],
      },
    });
  },
};

export default example;
