/** DATA-A05 F19 virtualized groups and F22 grouped export, from the component entry alone. Layout is checked in e2e. */
import { afterEach, describe, expect, it } from 'vitest';
import './war-data-view.js';
import { handleDelay, handleUntil, createList, getAll, getOne, getRowKeys, getHeadingKeys, getEvents, type Row } from './groups-test-fixture.js';

afterEach(() => {
  document.body.replaceChildren();
});

const parcels = (count: number): Row[] =>
  Array.from({ length: count }, (_, id) => ({ id, hub: id < count / 2 ? 'north' : 'south', tall: id % 7 === 0 }));

describe('F19 virtualized groups', () => {
  const start = async (count: number, more: Record<string, unknown> = {}) => {
    const view = createList({ data: parcels(count), groupBy: 'hub', virtualize: { overscan: 3 }, ...more }, 300);
    await handleUntil(() => getRowKeys(view).length, 'rows');
    await handleDelay(60);
    return view;
  };

  it('draws a window of rows with the ARIA of the whole set', async () => {
    const view = await start(5000);
    expect(getAll(view, '[data-virtual]').length < 40).toBe(true);
    expect(getOne(view, '[role="grid"]').getAttribute('aria-rowcount')).toBe('5002');
    expect(getAll(view, '[data-war-row]')[2]!.getAttribute('aria-setsize')).toBe('2500');
  });
});

describe('F22 grouped export', () => {
  const data: Row[] = [
    { id: 1, team: 'a', name: '=1+1', cost: 2 },
    { id: 2, team: 'a', name: 'x,"y"', cost: 3 },
    { id: 3, team: 'b', name: 'z', cost: 5 },
  ];
  const groupOptions = { groupAggregates: [{ field: 'cost', fn: 'sum' }] };
  const start = async (more: Record<string, unknown> = {}) => {
    const view = createList({ data, groupBy: 'team', groupOptions, ...more });
    await handleUntil(() => getHeadingKeys(view).length === 2, 'groups');
    return view;
  };

  it('writes levels and subtotals, escaped and neutralised', async () => {
    const view = await start({ collapsedGroups: ['b'] });
    const csv = view.exportGroupedView({ format: 'csv', includeCollapsed: false });
    expect(csv).toMatch(/^level,type,label,count/);
    expect(csv).toContain("'=1+1");
    expect(csv).toContain('"x,""y"""');
    expect(csv).toContain('0,group,b,1,5');
    expect(csv).not.toContain(',z,');
  });

  it('round-trips the view state into a second list', async () => {
    const first = await start({ collapsedGroups: ['a'] });
    first.setSort([{ field: 'name', direction: 'desc' }]);
    first.searchText = 'z';
    await first.updateComplete;
    const second = createList({ data, groupOptions });
    const changes = getEvents(second, 'view-state-change');
    second.setViewState(first.getViewState()!);
    await handleUntil(() => changes.length && getHeadingKeys(second).join() === getHeadingKeys(first).join(), 'same groups');
    await handleDelay(50);
    expect(getRowKeys(second)).toEqual(getRowKeys(first));
    expect(second.getViewState()).toEqual(first.getViewState());
  });
});
