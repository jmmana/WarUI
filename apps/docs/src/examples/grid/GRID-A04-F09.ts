import {
  createServerQuery,
  type ServerQueryRequest,
} from '@warlockcode/warui-core';
import {
  createPeople,
  createPeopleGrid,
  mountGridDemo,
  type Person,
} from './_demo/index.js';
import type { Example } from '../../lib/examples.js';

/** Stands in for the HTTP endpoint. */
function fakeServer(people: readonly Person[], request: ServerQueryRequest) {
  const word = request.filter.quick.toLowerCase();
  const found = people.filter((p) => p.name.toLowerCase().includes(word));
  const [key] = request.sort;
  if (key) {
    const id = key.columnId as keyof Person;
    found.sort(
      (a, b) =>
        String(a[id]).localeCompare(String(b[id]), 'en', { numeric: true }) *
        (key.direction === 'asc' ? 1 : -1),
    );
  }
  const start = request.pageIndex * request.pageSize;
  return {
    rows: found.slice(start, start + request.pageSize),
    totalCount: found.length,
  };
}

const source = `const api = createGrid({ columns, rows: [], manualSorting: true });
createServerQuery(api, { load: ({ sort, signal }) => fetchRows(sort, signal) });`;
const react = `const api = createGrid({ columns, rows: [], manualSorting: true });
createServerQuery(api, { load: ({ sort, signal }) => fetchRows(sort, signal) });`;

export default {
  featureId: 'GRID-A04-F09',
  title: 'Server-side sorting',
  description:
    'Header clicks send the sort model to the server and show the rows as returned.',
  expectedBehavior:
    'Clicking Name sends the sort and shows the server order; stale responses are ignored.',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'manualSorting',
      description: 'The grid does not reorder rows.',
    },
    {
      kind: 'Function',
      name: 'createServerQuery',
      description: 'Loads rows for the current sort, filter and page.',
    },
  ],
  sources: {
    html: source,
    react,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target) {
    const people = createPeople(500);
    const grid = createPeopleGrid(0, { manualSorting: true });
    const demo = mountGridDemo(target, { grid, editable: [] });
    const log = demo.output('Sort request', '', 'Server request');
    const query = createServerQuery<Person>(grid, {
      pageSize: 100,
      load: (request) => {
        log.value = JSON.stringify({
          sort: request.sort,
          filter: request.filter,
          pageIndex: request.pageIndex,
        });
        return Promise.resolve(fakeServer(people, request));
      },
    });
    demo.button('Sort by name', () => grid.toggleSort('name'));
    void query;
  },
} satisfies Example;
