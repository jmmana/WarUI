import { describe, expect, it, vi } from 'vitest';
import {
  constrainItems,
  requestSize,
  resolveConstraints,
  type ConstraintViolation,
} from './constraints.js';
import type { DashboardItem } from './types.js';

describe('resolveConstraints', () => {
  it('applies defaults', () => {
    const warn = vi.fn();
    expect(resolveConstraints({}, 12, warn)).toEqual({
      minW: 1,
      maxW: 12,
      minH: 1,
      maxH: Infinity,
    });
    expect(warn).not.toHaveBeenCalled();
  });

  it('caps maxW at columns and keeps maxH=Infinity', () => {
    const c = resolveConstraints({ maxW: 20, maxH: Infinity }, 12, vi.fn());
    expect(c.maxW).toBe(12);
    expect(c.maxH).toBe(Infinity);
  });

  it('lets minW win over maxW and warns', () => {
    const warn = vi.fn();
    const c = resolveConstraints({ id: 'a', minW: 5, maxW: 3 }, 12, warn);
    expect(c).toMatchObject({ minW: 5, maxW: 5 });
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn.mock.calls[0]?.[0]).toContain('minW');
  });

  it('caps minW at columns and warns', () => {
    const warn = vi.fn();
    const c = resolveConstraints({ minW: 20 }, 12, warn);
    expect(c).toMatchObject({ minW: 12, maxW: 12 });
    expect(warn).toHaveBeenCalledTimes(1);
  });

  it('lets minH win over maxH', () => {
    const warn = vi.fn();
    expect(resolveConstraints({ minH: 4, maxH: 2 }, 12, warn)).toMatchObject({
      minH: 4,
      maxH: 4,
    });
    expect(warn).toHaveBeenCalledTimes(1);
  });
});

describe('constrainItems (initial layout)', () => {
  it('renders items below minW at minW and reports the violation', () => {
    const events: ConstraintViolation[] = [];
    const items: DashboardItem[] = [
      { id: 'chart', x: 0, y: 0, w: 2, h: 1, minW: 4, minH: 3 },
    ];
    const [item] = constrainItems(items, {
      columns: 12,
      onViolation: (e) => events.push(e),
      warn: vi.fn(),
    });
    expect(item).toMatchObject({ w: 4, h: 3 });
    expect(events[0]).toEqual({
      itemId: 'chart',
      property: 'w',
      constraint: 'minW',
      requested: 2,
      applied: 4,
      action: 'clamped',
    });
    expect(events).toHaveLength(2);
    expect(items[0]?.w).toBe(2);
  });

  it('clamps an item that is out of range after constraints changed', () => {
    const [item] = constrainItems([{ x: 0, y: 0, w: 8, h: 1, maxW: 3 }], {
      columns: 12,
      warn: vi.fn(),
    });
    expect(item?.w).toBe(3);
  });
});

describe('requestSize', () => {
  const kpi: DashboardItem = { id: 'kpi', x: 0, y: 0, w: 3, h: 2, maxW: 3 };

  it('accepts values in range without events', () => {
    const onViolation = vi.fn();
    const result = requestSize(kpi, { w: 2 }, { columns: 12, onViolation });
    expect(result.item.w).toBe(2);
    expect(result.rejected).toBe(false);
    expect(onViolation).not.toHaveBeenCalled();
  });

  it('clamps in clamp mode and reports original and applied value', () => {
    const events: ConstraintViolation[] = [];
    const result = requestSize(
      kpi,
      { w: 5 },
      { columns: 12, onViolation: (e) => events.push(e) },
    );
    expect(result.item.w).toBe(3);
    expect(events).toEqual([
      {
        itemId: 'kpi',
        property: 'w',
        constraint: 'maxW',
        requested: 5,
        applied: 3,
        action: 'clamped',
      },
    ]);
  });

  it('rejects in strict mode and leaves the item unchanged', () => {
    const events: ConstraintViolation[] = [];
    const result = requestSize(
      kpi,
      { w: 5, h: 4 },
      { columns: 12, mode: 'strict', onViolation: (e) => events.push(e) },
    );
    expect(result.rejected).toBe(true);
    expect(result.item).toBe(kpi);
    expect(events).toHaveLength(1);
    expect(events[0]).toMatchObject({
      action: 'rejected',
      requested: 5,
      applied: 3,
    });
  });

  it('never exceeds columns', () => {
    const result = requestSize(
      { x: 0, y: 0, w: 2, h: 1 },
      { w: 50 },
      { columns: 6 },
    );
    expect(result.item.w).toBe(6);
  });
});