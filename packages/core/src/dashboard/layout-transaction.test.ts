// @vitest-environment node
import { describe, expect, it } from 'vitest';
import type { LayoutItem } from './collision-modes.js';
import {
  createLayoutEngine,
  type LayoutEngineOptions,
  type LayoutOperation,
} from './layout-engine.js';

const item = (id: string, x: number, y: number, w: number, h: number): LayoutItem => ({
  id,
  x,
  y,
  w,
  h,
});

const base: LayoutItem[] = [
  item('a', 0, 0, 4, 2),
  item('b', 4, 0, 4, 2),
  item('c', 8, 0, 4, 1),
  item('d', 8, 1, 2, 2),
  item('e', 10, 1, 2, 1),
  item('f', 0, 2, 6, 1),
  item('g', 6, 2, 2, 2),
  item('h', 8, 3, 4, 1),
];

const template: LayoutOperation[] = [
  { type: 'remove', id: 'c' },
  { type: 'add', item: item('t1', 8, 0, 4, 1) },
  { type: 'remove', id: 'e' },
  { type: 'add', item: item('t2', 10, 1, 2, 1) },
  { type: 'remove', id: 'h' },
  { type: 'add', item: item('t3', 8, 3, 4, 1) },
];

const make = (extra: Partial<LayoutEngineOptions> = {}) =>
  createLayoutEngine({ columns: 12, layout: base, ...extra });

function counted(engine: ReturnType<typeof make>) {
  const events: number[] = [];
  engine.on('layoutChange', (change) => events.push(change.operations));
  return events;
}

describe('DASH-A01-F25 batched transactions', () => {
  it('publishes one layoutChange per committed batch, one per op unbatched', () => {
    const batched = make();
    const batchedEvents = counted(batched);
    batched.batch(() => template.forEach((op) => batched.apply(op)));
    expect(batchedEvents).toEqual([template.length]);

    const unbatched = make();
    const unbatchedEvents = counted(unbatched);
    template.forEach((op) => unbatched.apply(op));
    expect(unbatchedEvents).toEqual(template.map(() => 1));
  });

  it('delivers the final layout in the single event', () => {
    const engine = make();
    const seen: LayoutItem[][] = [];
    engine.on('layoutChange', (change) => seen.push(change.layout));
    engine.batch(() => template.forEach((op) => engine.apply(op)));
    expect(seen).toHaveLength(1);
    expect(seen[0]).toEqual(engine.getLayout());
  });

  it('gives the same final layout as unbatched, in every collision mode', () => {
    const ops: LayoutOperation[] = [
      ...template,
      { type: 'move', id: 'a', x: 4, y: 0 },
      { type: 'resize', id: 'f', w: 3, h: 2 },
      { type: 'move', id: 'g', x: 0, y: 5 },
    ];
    const modes: Partial<LayoutEngineOptions>[] = [
      {},
      { collisionMode: 'block' },
      { collisionMode: 'block', blockBehavior: 'nearest' },
      { compact: 'vertical' },
    ];
    for (const mode of modes) {
      const batched = make(mode);
      batched.batch(() => ops.forEach((op) => batched.apply(op)));
      const plain = make(mode);
      ops.forEach((op) => plain.apply(op));
      expect(batched.getLayout()).toEqual(plain.getLayout());
    }
  });

  it('restores the exact prior layout on explicit rollback', () => {
    const engine = make();
    const events = counted(engine);
    const before = engine.getLayout();
    engine.beginTransaction();
    template.forEach((op) => engine.apply(op));
    expect(engine.getLayout()).not.toEqual(before);
    engine.rollback();
    expect(engine.getLayout()).toEqual(before);
    expect(events).toEqual([]);
  });

  it('rolls back automatically when the batch callback throws', () => {
    const engine = make();
    const events = counted(engine);
    const before = engine.getLayout();
    expect(() =>
      engine.batch(() => {
        template.slice(0, 4).forEach((op) => engine.apply(op));
        throw new Error('boom');
      }),
    ).toThrow('boom');
    expect(engine.getLayout()).toEqual(before);
    expect(events).toEqual([]);
  });

  it('rolls back when an operation inside the batch throws', () => {
    const engine = make();
    const before = engine.getLayout();
    expect(() =>
      engine.batch(() => {
        engine.apply(template[0] as LayoutOperation);
        engine.apply({ type: 'remove', id: 'missing' });
      }),
    ).toThrow(RangeError);
    expect(engine.getLayout()).toEqual(before);
  });

  it('restores columns and discards deferred columnsChange on rollback', () => {
    const engine = make();
    const columnEvents: unknown[] = [];
    engine.on('columnsChange', (change) => columnEvents.push(change));
    expect(() =>
      engine.batch(() => {
        engine.apply({ type: 'setColumns', columns: 6 });
        throw new Error('boom');
      }),
    ).toThrow('boom');
    expect(engine.getColumns()).toBe(12);
    expect(columnEvents).toEqual([]);
  });

  it('defers columnsChange to commit and fires it before layoutChange', () => {
    const engine = make();
    const order: string[] = [];
    engine.on('columnsChange', () => order.push('columns'));
    engine.on('layoutChange', () => order.push('layout'));
    engine.batch(() => {
      engine.apply({ type: 'setColumns', columns: 6 });
      expect(order).toEqual([]);
      engine.apply({ type: 'move', id: 'a', x: 0, y: 4 });
    });
    expect(order).toEqual(['columns', 'layout']);
  });

  it('flattens nested batches into the outermost transaction', () => {
    const engine = make();
    const events = counted(engine);
    engine.batch(() => {
      engine.apply(template[0] as LayoutOperation);
      engine.batch(() => {
        engine.apply(template[1] as LayoutOperation);
        engine.batch(() => engine.apply(template[2] as LayoutOperation));
      });
      expect(events).toEqual([]);
      engine.apply(template[3] as LayoutOperation);
    });
    expect(events).toEqual([4]);
  });

  it('flattens nested explicit begin and commit calls', () => {
    const engine = make();
    const events = counted(engine);
    engine.beginTransaction();
    engine.apply(template[0] as LayoutOperation);
    engine.beginTransaction();
    engine.apply(template[1] as LayoutOperation);
    engine.commit();
    expect(events).toEqual([]);
    engine.commit();
    expect(events).toEqual([2]);
  });

  it('rolls back the whole transaction when a nested batch throws or rolls back', () => {
    const before = make().getLayout();
    const thrown = make();
    expect(() =>
      thrown.batch(() =>
        thrown.batch(() => {
          thrown.apply(template[0] as LayoutOperation);
          throw new Error('inner');
        }),
      ),
    ).toThrow('inner');
    expect(thrown.getLayout()).toEqual(before);

    const rolled = make();
    const events = counted(rolled);
    rolled.batch(() => {
      rolled.apply(template[0] as LayoutOperation);
      rolled.batch(() => {
        rolled.apply(template[1] as LayoutOperation);
        rolled.rollback();
      });
    });
    expect(rolled.getLayout()).toEqual(before);
    expect(events).toEqual([]);
  });

  it('publishes nothing for an empty transaction or only rejected operations', () => {
    const engine = make();
    const events = counted(engine);
    engine.beginTransaction();
    engine.commit();
    engine.batch(() => undefined);
    expect(events).toEqual([]);

    const blocked = make({ collisionMode: 'block' });
    const blockedEvents = counted(blocked);
    blocked.batch(() => {
      expect(blocked.apply({ type: 'move', id: 'a', x: 4, y: 0 }).rejected).toBeDefined();
    });
    expect(blockedEvents).toEqual([]);
  });

  it('returns the callback value and rejects commit without a transaction', () => {
    const engine = make();
    expect(engine.batch(() => 42)).toBe(42);
    expect(() => engine.commit()).toThrow('No open transaction');
    expect(() => engine.rollback()).toThrow('No open transaction');
  });

  it('warns when the callback is async and commits at the sync boundary', async () => {
    const warnings: string[] = [];
    const engine = make({ onWarning: (message) => warnings.push(message) });
    const events = counted(engine);
    await engine.batch(async () => {
      engine.apply(template[0] as LayoutOperation);
    });
    expect(warnings).toHaveLength(1);
    expect(events).toEqual([1]);
  });
});