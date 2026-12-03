import { expect, it } from 'vitest';
import { GridConfigError } from './create-grid.js';
import {
  createCursorPager,
  CursorError,
  validatePageNode,
  type CursorRequest,
} from './page-node.js';

const byAt = [{ columnId: 'at', direction: 'desc' }] as const;

it('validates an offset page node', () => {
  expect(
    validatePageNode({ mode: 'offset', limit: 25, offset: 50 }).page,
  ).toEqual({ mode: 'offset', limit: 25, offset: 50 });
  expect(validatePageNode({ mode: 'offset', limit: 5 }).page).toEqual({
    mode: 'offset',
    limit: 5,
    offset: 0,
  });
});

it('appends the tiebreaker in cursor mode only when missing', () => {
  const options = { tiebreakerField: 'id' };
  const result = validatePageNode({ mode: 'cursor', limit: 10 }, options, byAt);
  expect(result.sort).toEqual([...byAt, { columnId: 'id', direction: 'asc' }]);
  const own = [{ columnId: 'id', direction: 'desc' }] as const;
  expect(
    validatePageNode({ mode: 'cursor', limit: 10 }, options, own).sort,
  ).toBe(own);
  expect(() => validatePageNode({ mode: 'cursor', limit: 10 })).toThrow(
    'tiebreakerField',
  );
});

it('rejects a limit above maxPageSize and a limit of 0', () => {
  expect(() =>
    validatePageNode({ mode: 'offset', limit: 101 }, { maxPageSize: 100 }),
  ).toThrow('exceeds maxPageSize 100');
  expect(() => validatePageNode({ mode: 'offset', limit: 0 })).toThrow(
    GridConfigError,
  );
  expect(() => validatePageNode({ mode: 'offset', limit: 1.5 })).toThrow(
    'page.limit',
  );
});

it('keeps offset and cursor fields mutually exclusive', () => {
  const options = { tiebreakerField: 'id' };
  expect(() =>
    validatePageNode({ mode: 'offset', limit: 5, after: 'x' }, options),
  ).toThrow('offset mode');
  expect(() =>
    validatePageNode({ mode: 'cursor', limit: 5, offset: 0 }, options),
  ).toThrow('cursor mode');
  expect(() =>
    validatePageNode(
      { mode: 'cursor', limit: 5, after: 'a', before: 'b' },
      options,
    ),
  ).toThrow('exclusive');
  expect(() => validatePageNode({ mode: 'x', limit: 5 })).toThrow('page.mode');
});

it('passes opaque tokens through and resets the cursor on a sort change', async () => {
  const requests: CursorRequest[] = [];
  const pager = createCursorPager<number>({
    limit: 2,
    sort: byAt,
    tiebreakerField: 'id',
    fetchPage: (request) => {
      requests.push(request);
      return { rows: [1, 2], nextCursor: '%%not-json%%', prevCursor: '??' };
    },
  });
  await pager.first();
  await pager.next();
  expect(requests[1]?.after).toBe('%%not-json%%');
  expect(requests[1]?.sort.at(-1)?.columnId).toBe('id');
  await pager.previous();
  expect(requests[2]?.before).toBe('??');
  const state = await pager.setSort([{ columnId: 'at', direction: 'asc' }]);
  expect(requests[3]?.after).toBeUndefined();
  expect(state.page).toEqual({ mode: 'cursor', limit: 2 });
});

it('surfaces a typed cursor error and restarts from the first page', async () => {
  let fail = false;
  const pager = createCursorPager<number>({
    limit: 2,
    sort: byAt,
    tiebreakerField: 'id',
    fetchPage: () => {
      if (fail) throw new CursorError('expired');
      return { rows: [1], nextCursor: 'n' };
    },
  });
  await pager.first();
  fail = true;
  await expect(pager.next()).rejects.toBeInstanceOf(CursorError);
  expect(pager.getState()).toBeUndefined();
  fail = false;
  expect((await pager.next()).page.after).toBeUndefined();
  expect(() =>
    createCursorPager({
      limit: 0,
      sort: [],
      tiebreakerField: 'id',
      fetchPage: () => ({ rows: [] }),
    }),
  ).toThrow(GridConfigError);
});
