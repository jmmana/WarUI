import { QueryEngine } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import {
  createPeople,
  createPeopleGrid,
  mountGridDemo,
  peopleColumns,
  type Person,
} from './_demo/index.js';

const source = `const api = createGrid({ rows, columns });
api.setQuery({ version: 1, sort: [{ columnId: 'age', direction: 'asc' }] });
api.patchQuery({ filter: { columnId: 'name', text: 'rosales' } });
const url = '?q=' + encodeURIComponent(JSON.stringify(api.getQuery()));
const page = new QueryEngine(getValue).evaluate(rows, api.getQuery());`;

export default {
  featureId: 'GRID-A01-F15',
  title: 'Query engine boundary',
  description:
    'Sort, filter, grouping and paging as one serialisable descriptor, shown beside the grid.',
  expectedBehavior:
    'Header and filter interactions update the JSON. Applying edited JSON updates the grid. Server mode shows the same descriptor as the request payload.',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'getQuery',
      description: 'Returns the current QueryDescriptor as plain data.',
    },
    {
      kind: 'Method',
      name: 'setQuery',
      description:
        'Validates a descriptor against the columns and applies it in one commit.',
    },
    {
      kind: 'Method',
      name: 'patchQuery',
      description: 'Shallow merge. Present keys replace, null clears.',
    },
    {
      kind: 'Event',
      name: 'query:changed',
      description: 'The descriptor changed.',
    },
    {
      kind: 'Class',
      name: 'QueryEngine',
      description:
        'Evaluates a descriptor client-side or on a server with identical row order.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target) {
    const doc = target.ownerDocument;
    const rows = createPeople(10);
    const api = createPeopleGrid(10, {
      rows,
      columns: [peopleColumns[0], peopleColumns[1], peopleColumns[2]],
    });
    const demo = mountGridDemo(target, { grid: api, height: 360 });
    const engine = new QueryEngine<Person>((row, id) =>
      id === 'name' ? row.name : id === 'age' ? row.age : row.id,
    );
    const filter = demo.input('Filter name', { type: 'search' }, (text) =>
      api.patchQuery({
        filter: text ? { columnId: 'name', text } : null,
      }),
    );
    demo.button('Sort by age', () => {
      const current = api.getQuery().sort[0];
      api.patchQuery({
        sort: [
          {
            columnId: 'age',
            direction:
              current?.columnId === 'age' && current.direction === 'asc'
                ? 'desc'
                : 'asc',
          },
        ],
      });
    });
    const mode = demo.select(
      'Evaluation',
      [
        ['client', 'Client'],
        ['server', 'Server'],
      ],
      () => refresh(),
    );
    const status = demo.output('Query result', '', 'Query');
    status.setAttribute('aria-live', 'polite');
    const editor = doc.createElement('textarea');
    editor.rows = 12;
    editor.dir = 'ltr';
    editor.id = 'grid-a01-f15-query';
    const editorLabel = doc.createElement('label');
    editorLabel.htmlFor = editor.id;
    editorLabel.textContent = 'Query descriptor (JSON)';
    const error = doc.createElement('p');
    error.setAttribute('role', 'alert');
    error.hidden = true;
    demo.box('Query descriptor').append(editorLabel, editor, error);
    const server = doc.createElement('div');
    server.setAttribute('role', 'region');
    server.setAttribute('aria-label', 'Server request');
    const payload = doc.createElement('pre');
    const parity = doc.createElement('p');
    server.append(payload, parity);
    const serverBox = demo.box('Server rows');
    serverBox.append(server);
    const urlOut = demo.output('Query URL', '', 'Shareable URL');
    const refresh = () => {
      const query = api.getQuery();
      status.value = `${api.getRowCount()} rows`;
      editor.value = JSON.stringify(query, null, 2);
      if (doc.activeElement !== filter) filter.value = query.filter?.text ?? '';
      serverBox.hidden = mode.value !== 'server';
      payload.textContent = JSON.stringify(
        { method: 'POST', path: '/rows', body: { query } },
        null,
        2,
      );
      const remote = engine
        .evaluate(rows, query)
        .rows.map((row) => row.id)
        .join(',');
      const local = api
        .getVisibleRows()
        .map((row) => row.id)
        .join(',');
      parity.textContent =
        remote === local ? 'Server rows match client rows' : 'Rows differ';
    };
    api.on('batch:committed', refresh);
    demo.button('Apply', () => {
      try {
        api.setQuery(JSON.parse(editor.value) as never);
        error.hidden = true;
      } catch (problem) {
        error.textContent =
          problem instanceof Error ? problem.message : 'Invalid query';
        error.hidden = false;
      }
      refresh();
    });
    demo.button('Copy as URL', () => {
      const url = `?q=${encodeURIComponent(JSON.stringify(api.getQuery()))}`;
      urlOut.value = url;
      try {
        void doc.defaultView?.navigator.clipboard
          .writeText(url)
          .catch(() => undefined);
      } catch {
        // Clipboard access is optional.
      }
    });
    refresh();
  },
} satisfies Example;
