import { describe, expect, it } from 'vitest';
import { calendarCrossDrop, calendarDragOut, calendarDropAccepts, calendarExternalDrop, calendarGroupDrop, calendarRecurringDrag } from './drag-groups.js';

const el = (cls: string): HTMLElement => {
  const e = document.createElement('div');
  e.className = cls;
  e.dataset.title = 'Task';
  return e;
};

describe('external drop (CALE-A12-F21)', () => {
  it('filters by selector or function', () => {
    expect(calendarDropAccepts(el('card'), '.card')).toBe(true);
    expect(calendarDropAccepts(el('other'), '.card')).toBe(false);
    expect(calendarDropAccepts(el('other'), (e) => e.className === 'other')).toBe(true);
    expect(calendarDropAccepts(el('x'), null)).toBe(true);
  });
  it('fires drop before eventReceive, with data from an object or function, and revert', () => {
    const log: string[] = [];
    const store: unknown[] = [];
    const run = (eventData: never) =>
      calendarExternalDrop(el('card'), new Date(2026, 2, 5), {
        eventData,
        onDrop: () => log.push('drop'),
        onReceive: ({ revert }) => {
          log.push('receive');
          revert();
        },
        create: (e) => {
          store.push(e);
          return () => store.pop();
        },
      });
    const a = run({ title: 'Fixed' } as never);
    expect(a.order).toEqual(['drop', 'eventReceive']);
    expect(log).toEqual(['drop', 'receive']);
    expect(store).toEqual([]);
    const b = run(((e: Element) => ({ title: (e as HTMLElement).dataset.title })) as never);
    expect(b.created?.title).toBe('Task');
  });
  it('without eventData the drop still fires but nothing is created', () => {
    const r = calendarExternalDrop(el('card'), new Date(), { create: () => () => undefined, onDrop: () => undefined });
    expect(r).toEqual({ accepted: true, created: null, order: ['drop'] });
    expect(calendarExternalDrop(el('no'), new Date(), { dropAccept: '.card', create: () => () => undefined }).accepted).toBe(false);
  });
});

describe('drag out (CALE-A12-F22)', () => {
  const event = { id: 'e', title: 'Call', start: new Date(Date.UTC(2026, 2, 2, 9)), end: null, extendedProps: { a: 1 } };
  it('fires only for an accepting target and removes only when confirmed', () => {
    const opts = { targetAccepts: true, removeOnDropOut: false, dragOutData: true };
    const kept = calendarDragOut(event, 'target', opts);
    expect([kept.fire, kept.remove, kept.revert]).toEqual([true, false, true]);
    expect((JSON.parse(kept.dataTransfer['application/json'] as string) as { title: string }).title).toBe('Call');
    const removed = calendarDragOut(event, 'target', { ...opts, removeOnDropOut: true });
    expect([removed.remove, removed.revert]).toEqual([true, false]);
  });
  it('dropping outside or on a refusing target reverts with no payload', () => {
    const out = calendarDragOut(event, 'outside', { targetAccepts: true, removeOnDropOut: true, dragOutData: true });
    expect([out.fire, out.revert, Object.keys(out.dataTransfer).length]).toEqual([false, true, 0]);
    expect(calendarDragOut(event, 'target', { targetAccepts: false, removeOnDropOut: true, dragOutData: true }).fire).toBe(false);
  });
});

describe('cross-calendar drag (CALE-A12-F23)', () => {
  const make = (group: string | null, valid = true) => {
    const items: string[] = [];
    return { items, cal: { dragGroup: group, remove: (e: string) => items.splice(items.indexOf(e), 1), add: (e: string) => items.push(e), validate: () => valid } };
  };
  it('exchanges events only inside a drag group, validating on the target', () => {
    const a = make('g');
    a.items.push('x');
    const b = make('g');
    expect(calendarCrossDrop({ event: 'x', mode: 'move', source: a.cal, target: b.cal })).not.toBeNull();
    expect([a.items, b.items]).toEqual([[], ['x']]);
    const other = make('h');
    expect(calendarCrossDrop({ event: 'x', mode: 'move', source: b.cal, target: other.cal })).toBeNull();
    const strict = make('g', false);
    expect(calendarCrossDrop({ event: 'x', mode: 'move', source: b.cal, target: strict.cal })).toBeNull();
    expect(b.items).toEqual(['x']);
  });
  it('undo reverses the move as one unit', () => {
    const a = make('g');
    a.items.push('x');
    const b = make('g');
    const undo = calendarCrossDrop({ event: 'x', mode: 'move', source: { ...a.cal, add: a.cal.add }, target: { ...b.cal, remove: b.cal.remove } });
    undo?.();
    undo?.();
    expect([a.items, b.items]).toEqual([['x'], []]);
  });
  it('copy mode leaves the source unchanged', () => {
    const a = make('g');
    a.items.push('x');
    const b = make('g');
    calendarCrossDrop({ event: 'x', mode: 'copy', source: a.cal, target: b.cal });
    expect([a.items, b.items]).toEqual([['x'], ['x']]);
  });
});

describe('group drag (CALE-A12-F24)', () => {
  const evs = ['a', 'b', 'c'].map((id, i) => ({ id, start: new Date(2026, 2, 2 + i, 9), renderEnd: new Date(2026, 2, 2 + i, 10) }));
  const mk = (limit: number) => {
    const applied: string[] = [];
    const undone: string[] = [];
    return { applied, undone, options: { validate: (c: { id: string; start: Date }) => (c.start.getDate() > limit ? 'late' : null), apply: (c: { id: string }) => applied.push(c.id), undo: (c: { id: string }) => undone.push(c.id) } };
  };
  it('moves all selected events by the same delta with one revert', () => {
    const m = mk(31);
    const r = calendarGroupDrop(evs, 86_400_000, { mode: 'all', ...m.options });
    expect(r.changes.map((c) => c.start.getDate())).toEqual([3, 4, 5]);
    r.revert();
    r.revert();
    expect(m.undone).toEqual(['a', 'b', 'c']);
  });
  it('all-or-nothing rejects the group; partial moves only valid members', () => {
    const strict = mk(4);
    const all = calendarGroupDrop(evs, 86_400_000, { mode: 'all', ...strict.options });
    expect([all.changes.length, all.rejected.map((r) => r.id), strict.applied]).toEqual([0, ['c'], []]);
    const loose = mk(4);
    const part = calendarGroupDrop(evs, 86_400_000, { mode: 'partial', ...loose.options });
    expect([part.changes.map((c) => c.id), part.rejected.map((r) => r.id), loose.applied]).toEqual([['a', 'b'], ['c'], ['a', 'b']]);
  });
  it('group resize moves only the end', () => {
    const m = mk(31);
    const r = calendarGroupDrop(evs, 3_600_000, { mode: 'all', ...m.options }, 'end');
    expect(r.changes.every((c) => c.end.getHours() === 11 && c.start.getHours() === 9)).toBe(true);
  });
});

describe('recurring drag scope (CALE-A12-F25)', () => {
  const series = { id: 's', start: new Date(2026, 2, 2, 9), duration: 3_600_000, rrule: 'FREQ=DAILY;COUNT=4', title: 'Daily' };
  const original = new Date(2026, 2, 3, 9);
  it('this adds an exception date and a standalone override', () => {
    const r = calendarRecurringDrag(series, original, 'this', 7_200_000);
    expect(r?.scope).toBe('this');
    expect(r?.exceptionDates).toEqual([original]);
    expect(r?.series[0]?.overrides?.[original.getTime()]?.start?.getHours()).toBe(11);
  });
  it('following splits, all shifts and a cancelled prompt changes nothing', () => {
    expect(calendarRecurringDrag(series, original, 'following', 3_600_000)?.series).toHaveLength(2);
    expect(calendarRecurringDrag(series, original, 'all', 3_600_000)?.series[0]?.start.getHours()).toBe(10);
    expect(calendarRecurringDrag(series, original, null, 3_600_000)).toBeNull();
  });
});
