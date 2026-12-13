import { describe, expect, it } from 'vitest';
import { configureGridOperatorMenu } from './operator-menu-config.js';

describe('operator menu config', () => {
  const all = ['equals', 'contains', 'startsWith', 'gt'];
  it('restricts, labels and orders', () => {
    expect(
      configureGridOperatorMenu(all, {
        allowed: ['equals', 'gt', 'contains'],
        labels: { gt: 'Greater than' },
        order: ['gt'],
      }).map((o) => o.label),
    ).toEqual(['Greater than', 'equals', 'contains']);
  });
  it('keeps the default order otherwise', () => {
    expect(configureGridOperatorMenu(all).map((o) => o.id)).toEqual(all);
  });
});
