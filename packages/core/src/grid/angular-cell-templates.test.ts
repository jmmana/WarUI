import { describe, expect, it } from 'vitest';
import {
  GridEmbeddedViews,
  gridCreateEditorContext,
  gridTemplateContextGuard,
} from './angular-cell-templates.js';

describe('angular templates', () => {
  it('guard narrows the context', () =>
    expect(
      gridTemplateContextGuard<{ id: number }>(null, { $implicit: { id: 1 } }),
    ).toBe(true));
  it('views bounded by viewport', () => {
    const v = new GridEmbeddedViews();
    v.update([0, 1, 2]);
    v.update([2, 3, 4]);
    expect(v.count).toBe(3);
    expect(v.destroyedCount).toBe(2);
  });
  it('editor receives commit and cancel', () => {
    const log: string[] = [];
    const ctx = gridCreateEditorContext(
      { id: 1 },
      'x',
      'name',
      (v) => log.push(`commit:${String(v)}`),
      () => log.push('cancel'),
    );
    ctx.commit('y');
    ctx.cancel();
    expect(log).toEqual(['commit:y', 'cancel']);
  });
});
