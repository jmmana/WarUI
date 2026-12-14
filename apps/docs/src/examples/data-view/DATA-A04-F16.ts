import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

const EXAMPLES = {
  simple: { field: 'status', operator: 'eq', value: 'open' },
  nested: {
    logic: 'or',
    filters: [
      {
        logic: 'and',
        filters: [
          { field: 'status', operator: 'eq', value: 'open' },
          { field: 'priority', operator: 'in', value: ['high', 'critical'] },
        ],
      },
      { field: 'assignee', operator: 'eq', value: 'me' },
    ],
  },
  negated: { field: 'status', operator: 'eq', value: 'closed', negate: true },
} as const;

export default dataviewExample({
  id: 'DATA-A04-F16',
  title: 'Programmatic filter expression API',
  expected:
    'A valid expression filters the results. With combine mode and, facets narrow the expression result; with replace the expression wins.',
  controls: [
    choice('example', 'Expression', 'nested', ['simple', 'nested', 'negated']),
    choice('mode', 'expressionCombineMode', 'and', ['and', 'replace']),
  ],
  attributes: (values) => [
    ['layout', 'list'],
    ['expression-combine-mode', String(values.mode ?? 'and')],
  ],
  setup(element, values) {
    element.expressionCombineMode = String(values.mode ?? 'and') as 'and';
    element.fieldMap = { title: 'name', subtitle: 'status' };
    element.facets = [
      { field: 'assignee', label: 'Assignee', type: 'checkbox' },
    ];
    element.showFilterChips = true;
    element.data = Array.from({ length: 40 }, (_, id) => ({
      id,
      name: `Ticket ${id}`,
      status: ['open', 'closed', 'open'][id % 3],
      priority: ['low', 'high', 'critical', 'medium'][id % 4],
      assignee: id % 5 ? 'you' : 'me',
    }));
    element.setFilterExpression(
      EXAMPLES[String(values.example ?? 'nested') as keyof typeof EXAMPLES],
    );
  },
});
