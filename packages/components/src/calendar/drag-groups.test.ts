import { describe, expect, it } from 'vitest';
import { calendarCrossDrop, calendarDragOut, calendarDropAccepts, calendarExternalDrop } from './drag-groups.js';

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
    expect(JSON.parse(kept.dataTransfer['application/json'] as string).title).toBe('Call');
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
