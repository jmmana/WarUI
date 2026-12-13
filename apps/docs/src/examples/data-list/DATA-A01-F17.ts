import { check, choice } from '../../lib/element-example.js';
import { datalistExample } from '../../lib/data-list-example.js';
import { createGraphQLAdapter } from '@warlockcode/warui';

export default datalistExample({
  id: 'DATA-A01-F17',
  title: 'GraphQL adapter with cursor pagination',
  expected:
    'Each load sends first and after using pageInfo.endCursor. hasNextPage false stops loading. A GraphQL errors array enters the error state.',
  controls: [
    { name: 'first', label: 'Page size (first)', type: 'number', default: 10 },
    choice('order', 'Order by', 'name', ['name', 'id']),
    check('errors', 'Return GraphQL errors', false),
  ],
  setup(list, values, log) {
    const users = Array.from({ length: 35 }, (_, id) => ({
      id,
      name: `User ${id + 1}`,
    }));
    list.itemKey = 'id';
    list.textField = 'name';
    list.loadMode = 'button';
    list.pageSize = Number(values.first);
    list.sort = { field: String(values.order), direction: 'asc' };
    list.dataProvider = createGraphQLAdapter({
      endpoint: '/graphql',
      query:
        'query Users($first: Int, $after: String) { users(first: $first, after: $after) { edges { node { id name } } pageInfo { endCursor hasNextPage } } }',
      connectionPath: 'users',
      fetchImpl: ((_url: string, init: RequestInit) => {
        const { variables } = JSON.parse(String(init.body)) as {
          variables: { first: number; after?: string };
        };
        log(`variables: ${JSON.stringify(variables)}`);
        const from = variables.after ? Number(variables.after) : 0;
        const slice = users.slice(from, from + variables.first);
        const body = {
          data: {
            users: {
              edges: slice.map((node) => ({ node })),
              pageInfo: {
                endCursor: String(from + slice.length),
                hasNextPage: from + slice.length < users.length,
              },
            },
          },
          ...(values.errors
            ? { errors: [{ message: 'Simulated GraphQL error' }] }
            : {}),
        };
        return Promise.resolve(new Response(JSON.stringify(body)));
      }) as unknown as typeof fetch,
    });
  },
});
