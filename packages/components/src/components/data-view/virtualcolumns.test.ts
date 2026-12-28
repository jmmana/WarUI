import { expect, it } from 'vitest';
import { getDrawnColumns } from './virtualcolumns.js';

const columns = Array.from({ length: 100 }, (_, i) => ({
  field: `c${i}`,
  width: '100px',
  ...(i === 40 ? { pinned: true } : {}),
}));

it('draws the pinned column and those in view, and builds the rows again when they change', () => {
  const host = document.createElement('div') as never as Parameters<
    typeof getDrawnColumns
  >[0];
  const rowCache = new Map<unknown, unknown>();
  Object.assign(host, {
    layout: 'table',
    rowColumns: columns,
    virtualization: { columns: true, columnOverscan: 0 },
    shownColumns: () => columns,
    isStacked: () => false,
    updateComplete: Promise.resolve(),
    requestUpdate: () => undefined,
    emit: () => undefined,
    rowCache,
  });
  rowCache.set(1, 'built with every column');
  const drawn = getDrawnColumns(host)!;
  expect(rowCache.size).toBe(0);
  expect(drawn[0]!.column.field).toBe('c40');
  expect(drawn.map(({ at }) => at)).toEqual([...drawn.keys()]);
  expect(drawn.length).toBeLessThan(14);
  expect(host.style.getPropertyValue('--war-data-view-row-template')).toMatch(
    /^100px 0px 100px/,
  );
  rowCache.set(1, 'built with these columns');
  getDrawnColumns(host);
  expect(rowCache.size).toBe(1);
  host.virtualization = {};
  expect(getDrawnColumns(host)).toBeUndefined();
  expect(rowCache.size).toBe(0);
});
