import { describe, expect, it } from 'vitest';
import { gridActionsExport, resolveGridCellActions } from './cell-actions.js';

describe('cell actions', () => {
  const actions = [
    { id: 'edit', label: 'Edit' },
    {
      id: 'del',
      label: 'Delete',
      visible: (r: Record<string, unknown>) => r.locked !== true,
    },
    { id: 'dup', label: 'Duplicate', exportable: true },
  ];
  it('splits inline and overflow and honours visibility', () => {
    expect(resolveGridCellActions(actions, {}, 2)).toEqual({
      inline: ['edit', 'del'],
      overflow: ['dup'],
    });
    expect(resolveGridCellActions(actions, { locked: true }, 2)).toEqual({
      inline: ['edit', 'dup'],
      overflow: [],
    });
  });
  it('exports only opted-in actions', () => {
    expect(gridActionsExport(actions)).toBe('Duplicate');
  });
});
