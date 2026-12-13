import { describe, expect, it } from 'vitest';
import { createGridKanban } from './kanban-board.js';

describe('kanban board', () => {
  const make = () => [
    { t: 'a', s: 'todo' },
    { t: 'b', s: 'doing' },
    { t: 'c', s: 'todo' },
  ];
  it('groups cards and moves them', () => {
    const rows = make();
    const k = createGridKanban(rows, {
      columnField: 's',
      columns: ['todo', 'doing', 'done'],
    });
    expect(k.getBoard().map((c) => c.cards.length)).toEqual([2, 1, 0]);
    expect(k.moveCard(0, 'done')).toEqual({ ok: true });
    expect(rows[0]?.s).toBe('done');
  });
  it('enforces WIP limits and canMove', () => {
    const k = createGridKanban(make(), {
      columnField: 's',
      columns: ['todo', 'doing'],
      wipLimits: { doing: 1 },
      canMove: (_c, _f, to) => to !== 'blocked',
    });
    expect(k.moveCard(0, 'doing')).toEqual({
      ok: false,
      reason: 'WIP limit 1 reached',
    });
    expect(k.moveCard(0, 'blocked').reason).toBe('Move not allowed');
    expect(k.moveCard(9, 'todo').reason).toBe('Unknown card');
  });
});
