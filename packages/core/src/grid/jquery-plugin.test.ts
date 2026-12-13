import { describe, expect, it } from 'vitest';
import { GridJqueryPlugin } from './jquery-plugin.js';

describe('jquery plugin', () => {
  it('two elements are independent', () => {
    const p = new GridJqueryPlugin<object>();
    const a = {};
    const b = {};
    const ia = p.warGrid(a, { rows: [1] });
    const ib = p.warGrid(b, { rows: [1, 2] });
    p.updateOptions(a, { rows: [1, 2, 3] });
    expect(ia.rows).toHaveLength(3);
    expect(ib.rows).toHaveLength(2);
    expect(ia.events).toHaveLength(1);
    expect(ib.events).toHaveLength(0);
  });
  it('destroy removes handlers and allows re-init', () => {
    const p = new GridJqueryPlugin<object>();
    const a = {};
    const first = p.warGrid(a, { rows: [] });
    p.destroy(a);
    expect(first.handlers.size).toBe(0);
    expect(p.has(a)).toBe(false);
    expect(p.warGrid(a, { rows: [] })).not.toBe(first);
  });
});
