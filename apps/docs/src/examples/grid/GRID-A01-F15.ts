import { createGrid, QueryEngine } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { action } from '../../lib/grid-demo.js';

const source = `const api = createGrid({ rows, columns });
api.setQuery({ version: 1, sort: [{ columnId: 'price', direction: 'asc' }] });
api.patchQuery({ filter: { columnId: 'name', text: 'pen' } });
const url = '?q=' + encodeURIComponent(JSON.stringify(api.getQuery()));
const page = new QueryEngine(getValue).evaluate(rows, api.getQuery());`;

type Row = { id: string; name: string; price: number };
const rows: Row[] = [
  { id: 'p1', name: 'Pencil', price: 3 },
  { id: 'p2', name: 'Pen', price: 5 },
  { id: 'p3', name: 'Notebook', price: 8 },
  { id: 'p4', name: 'Marker', price: 4 },
  { id: 'p5', name: 'Eraser', price: 1 },
  { id: 'p6', name: 'Ruler', price: 2 },
  { id: 'p7', name: 'Stapler', price: 9 },
  { id: 'p8', name: 'Tape', price: 2 },
  { id: 'p9', name: 'Glue', price: 3 },
  { id: 'p10', name: 'Scissors', price: 7 },
];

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
    const api = createGrid<Row>({
      batching: 'sync',
      rows,
      columns: [
        { id: 'name', field: 'name' },
        { id: 'price', field: 'price' },
      ],
      getRowId: (row) => row.id,
    });
    const engine = new QueryEngine<Row>((row, id) =>
      id === 'name' ? row.name : row.price,
    );
    const filter = doc.createElement('input');
    const filterLabel = doc.createElement('label');
    filterLabel.append('Filter name ', filter);
    filter.addEventListener('input', () =>
      api.patchQuery({
        filter: filter.value ? { columnId: 'name', text: filter.value } : null,
      }),
    );
    const table = doc.createElement('table');
    table.setAttribute('aria-label', 'Products');
    const head = doc.createElement('tr');
    const headers = new Map<string, HTMLElement>();
    for (const [id, title] of [
      ['name', 'Name'],
      ['price', 'Price'],
    ] as const) {
      const th = doc.createElement('th');
      th.scope = 'col';
      th.append(
        action(doc, `Sort by ${title.toLowerCase()}`, () => {
          const current = api.getQuery().sort[0];
          api.patchQuery({
            sort: [
              {
                columnId: id,
                direction:
                  current?.columnId === id && current.direction === 'asc'
                    ? 'desc'
                    : 'asc',
              },
            ],
          });
        }),
      );
      headers.set(id, th);
      head.append(th);
    }
    const thead = doc.createElement('thead');
    thead.append(head);
    const body = doc.createElement('tbody');
    table.append(thead, body);
    const status = doc.createElement('output');
    status.setAttribute('aria-label', 'Query result');
    status.setAttribute('aria-live', 'polite');
    const editor = doc.createElement('textarea');
    editor.rows = 12;
    editor.cols = 50;
    const editorLabel = doc.createElement('label');
    editorLabel.append('Query descriptor (JSON) ', editor);
    const error = doc.createElement('p');
    error.setAttribute('role', 'alert');
    error.hidden = true;
    const mode = doc.createElement('select');
    mode.add(new Option('Client', 'client'));
    mode.add(new Option('Server', 'server'));
    const modeLabel = doc.createElement('label');
    modeLabel.append('Evaluation ', mode);
    const server = doc.createElement('div');
    server.setAttribute('role', 'region');
    server.setAttribute('aria-label', 'Server request');
    const payload = doc.createElement('pre');
    const parity = doc.createElement('p');
    server.append(payload, parity);
    const urlOut = doc.createElement('output');
    urlOut.setAttribute('aria-label', 'Query URL');
    const refresh = () => {
      const query = api.getQuery();
      const first = query.sort[0];
      for (const [id, th] of headers)
        th.setAttribute(
          'aria-sort',
          first?.columnId === id
            ? first.direction === 'asc'
              ? 'ascending'
              : 'descending'
            : 'none',
        );
      body.replaceChildren(
        ...api.getVisibleRows().map((row) => {
          const tr = doc.createElement('tr');
          const name = doc.createElement('td');
          name.textContent = row.name;
          const price = doc.createElement('td');
          price.textContent = String(row.price);
          tr.append(name, price);
          return tr;
        }),
      );
      status.value = `${api.getRowCount()} rows`;
      editor.value = JSON.stringify(query, null, 2);
      if (doc.activeElement !== filter) filter.value = query.filter?.text ?? '';
      server.hidden = mode.value !== 'server';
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
    mode.addEventListener('change', refresh);
    target.append(
      filterLabel,
      table,
      status,
      modeLabel,
      editorLabel,
      action(doc, 'Apply', () => {
        try {
          api.setQuery(JSON.parse(editor.value) as never);
          error.hidden = true;
        } catch (problem) {
          error.textContent =
            problem instanceof Error ? problem.message : 'Invalid query';
          error.hidden = false;
        }
        refresh();
      }),
      error,
      server,
      action(doc, 'Copy as URL', () => {
        const url = `?q=${encodeURIComponent(JSON.stringify(api.getQuery()))}`;
        urlOut.value = url;
        try {
          void doc.defaultView?.navigator.clipboard
            .writeText(url)
            .catch(() => undefined);
        } catch {
          // Clipboard access is optional.
        }
      }),
      urlOut,
    );
    refresh();
  },
} satisfies Example;
