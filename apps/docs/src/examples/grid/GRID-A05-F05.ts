import {
  createGrid,
  createCursorPager,
  CursorError,
  validatePageNode,
  type CursorPager,
  type CursorPageResult,
  type CursorRequest,
  type GridSort,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

interface Entry {
  id: number;
  eventId: number;
  at: number;
  actor: string;
  action: string;
}

const actors = ['ana', 'ben', 'cy', 'dee'];
const actions = ['login', 'update', 'delete', 'export'];
const MAX_PAGE = 100;

const source = `const pager = createCursorPager({
  limit: 25,
  sort: [{ columnId: 'at', direction: 'desc' }],
  tiebreakerField: 'id', // appended to the sort when missing
  fetchPage: (request) => server.audit(request), // request.after is an opaque token
});
await pager.first();
await pager.next(); // sends { after: token } without parsing it
validatePageNode({ mode: 'offset', limit: 500 }, { maxPageSize: 100 }); // throws GridConfigError`;

const baseSort: readonly GridSort[] = [{ columnId: 'at', direction: 'desc' }];

export default {
  featureId: 'GRID-A05-F05',
  title: 'Paging nodes: offset and cursor',
  description:
    'A page node supports offset and limit paging and opaque cursor paging, with an automatic tiebreaker sort key in cursor mode.',
  expectedBehavior:
    'In offset mode with inserts on, rows shift between pages. In cursor mode, pages stay stable, and the AST shows an opaque after token and an automatically appended tiebreaker sort key. A limit of 0 or above 100 is reported as an error.',
  controls: [],
  api: [
    {
      kind: 'Type',
      name: 'PageNode',
      description: 'Offset or cursor page node.',
    },
    {
      kind: 'Function',
      name: 'validatePageNode',
      description: 'Validates a node, enforces maxPageSize and the tiebreaker.',
    },
    {
      kind: 'Function',
      name: 'createCursorPager',
      description: 'Pages with opaque tokens and resets on a sort change.',
    },
    {
      kind: 'Error',
      name: 'CursorError',
      description: 'Typed error for an invalid or expired cursor.',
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
    const make = (id: number, at: number): Entry => ({
      id,
      eventId: 1000 - id,
      at,
      actor: actors[id % actors.length] ?? 'ana',
      action: actions[id % actions.length] ?? 'login',
    });
    const entries: Entry[] = Array.from({ length: 100 }, (_, i) =>
      make(i + 1, Math.floor(i / 5)),
    );
    const value = (entry: Entry, key: string) =>
      (entry as unknown as Record<string, number>)[key] ?? 0;
    const cmp =
      (sort: readonly GridSort[]) =>
      (a: Entry, b: Entry): number => {
        for (const key of sort) {
          const x = value(a, key.columnId);
          const y = value(b, key.columnId);
          if (x !== y)
            return (x < y ? -1 : 1) * (key.direction === 'asc' ? 1 : -1);
        }
        return 0;
      };
    const encode = (entry: Entry) => btoa(JSON.stringify(entry));
    const decode = (token: string): Entry => {
      try {
        const parsed: unknown = JSON.parse(atob(token));
        if (typeof parsed === 'object' && parsed !== null)
          return parsed as Entry;
      } catch {
        /* falls through */
      }
      throw new CursorError('invalid');
    };
    const serve = (request: CursorRequest): CursorPageResult<Entry> => {
      const compare = cmp(request.sort);
      const sorted = [...entries].sort(compare);
      let rows: Entry[];
      if (request.after !== undefined) {
        const anchor = decode(request.after);
        const at = sorted.findIndex((e) => compare(e, anchor) > 0);
        rows = at < 0 ? [] : sorted.slice(at, at + request.limit);
      } else if (request.before !== undefined) {
        const anchor = decode(request.before);
        rows = sorted
          .filter((e) => compare(e, anchor) < 0)
          .slice(-request.limit);
      } else rows = sorted.slice(0, request.limit);
      const first = rows[0];
      const last = rows.at(-1);
      return {
        rows,
        ...(last &&
          sorted.some((e) => compare(e, last) > 0) && {
            nextCursor: encode(last),
          }),
        ...(first &&
          sorted.some((e) => compare(e, first) < 0) && {
            prevCursor: encode(first),
          }),
      };
    };

    const grid = createGrid<Entry>({
      batching: 'sync',
      rows: [],
      columns: [
        {
          id: 'id',
          field: 'id',
          valueFormatter: (v: unknown) => `Event ${String(v)}`,
        },
        { id: 'at', field: 'at' },
        { id: 'actor', field: 'actor' },
        { id: 'action', field: 'action' },
      ],
      getRowId: (row) => `${row.id}`,
    });
    const demo = mountGridDemo(target, {
      grid,
      label: 'Audit log',
      height: 340,
      selection: 'none',
      editable: [],
      hideStatus: true,
    });
    const mode = demo.select(
      'Paging mode',
      ['offset', 'cursor'].map((v) => [v, v] as const),
      () => reset(),
    );
    const limit = demo.input('Limit', { type: 'number' }, () => undefined);
    limit.value = '25';
    limit.addEventListener('change', () => reset());
    const sim = demo.toggle(
      'Simulate inserts every 2s',
      false,
      () => undefined,
    );
    const tie = demo.select(
      'Tiebreaker field',
      ['id', 'eventId'].map((v) => [v, v] as const),
      () => reset(),
    );
    const button = (label: string, run: () => void) => demo.button(label, run);
    const error = target.ownerDocument.createElement('p');
    error.setAttribute('role', 'alert');
    demo.box('Errors').append(error);
    const status = demo.output('Pager status', '', 'Pager');
    status.setAttribute('aria-live', 'polite');
    const pre = demo.code('Page AST');
    pre.setAttribute('role', 'region');

    let offset = 0;
    let pager: CursorPager<Entry> | undefined;
    const show = (list: readonly Entry[], ast: unknown, message: string) => {
      grid.setRows([...list]);
      demo.refresh();
      pre.textContent = JSON.stringify(ast, null, 1);
      status.value = message;
    };
    const load = async (kind: 'first' | 'next' | 'previous') => {
      error.textContent = '';
      try {
        const size = Number(limit.value);
        if (mode.value === 'offset') {
          const next =
            kind === 'next'
              ? offset + size
              : kind === 'previous'
                ? Math.max(0, offset - size)
                : 0;
          const { page } = validatePageNode(
            { mode: 'offset', limit: size, offset: next },
            { maxPageSize: MAX_PAGE },
          );
          if (page.mode !== 'offset') return;
          if (kind === 'next' && next >= entries.length) return;
          offset = page.offset;
          const list = [...entries]
            .sort(cmp(baseSort))
            .slice(offset, offset + page.limit);
          show(
            list,
            { page, sort: baseSort },
            `Page loaded, rows ${offset + 1} to ${offset + list.length}`,
          );
          return;
        }
        pager ??= createCursorPager<Entry>({
          limit: size,
          sort: baseSort,
          tiebreakerField: tie.value,
          maxPageSize: MAX_PAGE,
          fetchPage: serve,
        });
        const state = await pager[kind]();
        const n = state.rows.length;
        show(
          state.rows,
          { page: state.page, sort: state.sort },
          kind === 'first'
            ? `Page loaded, ${n} rows`
            : `${kind === 'next' ? 'Next' : 'Previous'} ${n} rows loaded`,
        );
      } catch (problem) {
        pager = undefined;
        error.textContent =
          problem instanceof Error ? problem.message : String(problem);
      }
    };
    const reset = () => {
      offset = 0;
      pager = undefined;
      void load('first');
    };
    const insert = () => {
      const top = entries.reduce((m, e) => Math.max(m, e.at), 0);
      const id = entries.reduce((m, e) => Math.max(m, e.id), 0) + 1;
      entries.push(make(id, top + 1));
      if (mode.value === 'offset')
        void load('first' as const).then(() => undefined);
    };
    const timer = setInterval(() => {
      if (!target.isConnected) clearInterval(timer);
      else if (sim.checked) insert();
    }, 2000);
    button('Previous page', () => void load('previous'));
    button('Next page', () => void load('next'));
    button('Insert row now', insert);
    void load('first');
  },
} satisfies Example;
