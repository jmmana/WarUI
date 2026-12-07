import {
  createServerQuery,
  mountGridPager,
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

const source = `const query = createServerQuery(api, { pageSize: 25, load });
mountGridPager(element, query);`;
const react = `const query = createServerQuery(api, { pageSize: 25, load });
mountGridPager(element, query);`;

export default {
  featureId: 'GRID-A19-F13',
  title: 'Server-side pagination',
  description:
    'Only the current page is requested; the pager uses the total count from the server.',
  expectedBehavior:
    'Next requests page 2 and the pager reads Rows 26\u201350 of 500.',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createServerQuery',
      description: 'Holds page index, size and total.',
    },
    {
      kind: 'Function',
      name: 'mountGridPager',
      description: 'Accepts the server query as its source.',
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
    const log = demo.output('Page request', '', 'Server request');
    const query = createServerQuery<Person>(grid, {
      pageSize: 25,
      load: (request) => {
        log.value = JSON.stringify({
          sort: request.sort,
          filter: request.filter,
          pageIndex: request.pageIndex,
        });
        return Promise.resolve(fakeServer(people, request));
      },
    });
    mountGridPager(demo.box('Pager'), query);
  },
} satisfies Example;
