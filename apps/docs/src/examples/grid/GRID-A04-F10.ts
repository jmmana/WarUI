import {
  createGridFilterModel,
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

const source = `const filters = createGridFilterModel(api, { manual: true });
createServerQuery(api, { filters, load });
filters.setQuickSearch('ada');`;
const react = `const filters = createGridFilterModel(api, { manual: true });
createServerQuery(api, { filters, load });
filters.setQuickSearch('ada');`;

export default {
  featureId: 'GRID-A04-F10',
  title: 'Server-side filtering',
  description:
    'A manual filter model is sent to the server instead of filtering loaded rows.',
  expectedBehavior:
    'Typing in the search box requests matching rows and returns to the first page.',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'createGridFilterModel(api, { manual: true })',
      description: 'Keeps the model without filtering.',
    },
    {
      kind: 'Option',
      name: 'createServerQuery filters',
      description: 'Reloads on every model change.',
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
    const log = demo.output('Filter request', '', 'Server request');
    const filters = createGridFilterModel(grid, { manual: true });
    const query = createServerQuery<Person>(grid, {
      pageSize: 100,
      filters,
      load: (request) => {
        log.value = JSON.stringify({
          sort: request.sort,
          filter: request.filter,
          pageIndex: request.pageIndex,
        });
        return Promise.resolve(fakeServer(people, request));
      },
    });
    demo.input('Search on server', { type: 'search' }, (text) =>
      filters.setQuickSearch(text),
    );
    void query;
  },
} satisfies Example;
