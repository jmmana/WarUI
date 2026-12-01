import {
  createCursorPager,
  CursorError,
  validatePageNode,
  type CursorPager,
  type CursorPageResult,
  type CursorRequest,
  type GridSort,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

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
    const doc = target.ownerDocument;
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

    const mode = doc.createElement('select');
    for (const v of ['offset', 'cursor']) mode.add(new Option(v, v));
    const modeLabel = doc.createElement('label');
    modeLabel.append('Paging mode ', mode);
    const limit = doc.createElement('input');
    limit.type = 'number';
    limit.value = '25';
    const limitLabel = doc.createElement('label');
    limitLabel.append('Limit ', limit);
    const sim = doc.createElement('input');
    sim.type = 'checkbox';
    const simLabel = doc.createElement('label');
    simLabel.append(sim, ' Simulate inserts every 2s');
    const tie = doc.createElement('select');
    for (const v of ['id', 'eventId']) tie.add(new Option(v, v));
    const tieLabel = doc.createElement('label');
    tieLabel.append('Tiebreaker field ', tie);
    const button = (label: string, run: () => void) => {
      const b = doc.createElement('button');
      b.type = 'button';
      b.textContent = label;
      b.addEventListener('click', run);
      return b;
    };
    const error = doc.createElement('p');
    error.setAttribute('role', 'alert');
    const status = doc.createElement('p');
    status.setAttribute('role', 'status');
    status.setAttribute('aria-label', 'Pager status');
    status.setAttribute('aria-live', 'polite');
    const table = doc.createElement('table');
    table.setAttribute('aria-label', 'Audit log');
    const region = doc.createElement('div');
    region.setAttribute('role', 'region');
    region.setAttribute('aria-label', 'Page AST');
    const pre = doc.createElement('pre');
    region.append(pre);

    let offset = 0;
    let pager: CursorPager<Entry> | undefined;
    const show = (list: readonly Entry[], ast: unknown, message: string) => {
      const head = doc.createElement('tr');
      for (const name of ['id', 'at', 'actor', 'action']) {
        const th = doc.createElement('th');
        th.textContent = name;
        head.append(th);
      }
      const body = list.map((entry) => {
        const tr = doc.createElement('tr');
        for (const text of [
          `Event ${entry.id}`,
          String(entry.at),
          entry.actor,
          entry.action,
        ]) {
          const td = doc.createElement('td');
          td.textContent = text;
          tr.append(td);
        }
        return tr;
      });
      table.replaceChildren(head, ...body);
      pre.textContent = JSON.stringify(ast, null, 1);
      status.textContent = message;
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
    mode.addEventListener('change', reset);
    limit.addEventListener('change', reset);
    tie.addEventListener('change', reset);
    const timer = setInterval(() => {
      if (!target.isConnected) clearInterval(timer);
      else if (sim.checked) insert();
    }, 2000);
    target.append(
      modeLabel,
      limitLabel,
      simLabel,
      tieLabel,
      button('Previous page', () => void load('previous')),
      button('Next page', () => void load('next')),
      button('Insert row now', insert),
      error,
      status,
      table,
      region,
    );
    void load('first');
  },
} satisfies Example;
