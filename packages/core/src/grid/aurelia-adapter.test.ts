import { describe, expect, it } from 'vitest';
import { GridAureliaAdapter } from './aurelia-adapter.js';

const r = (id: string, severity = 'high') => ({ id, severity });
describe('aurelia adapter', () => {
  it('rows update without re-creating templates', () => {
    const a = new GridAureliaAdapter();
    a.attached();
    a.rowsChanged([r('1'), r('2')]);
    a.bindSlot(0, 0);
    a.rowsChanged([r('3'), r('4')]);
    expect(a.bindSlot(0, 0)?.id).toBe('3');
    expect(a.created).toBe(1);
  });
  it('recycled slots receive the right row', () => {
    const a = new GridAureliaAdapter();
    a.rowsChanged(
      Array.from({ length: 100 }, (_, i) =>
        r(String(i), i % 2 ? 'low' : 'high'),
      ),
    );
    expect(a.bindSlot(1, 50)?.severity).toBe('high');
    expect(a.bindSlot(1, 51)?.severity).toBe('low');
    expect(a.templateCount).toBe(1);
  });
  it('detach destroys instances and subscriptions', () => {
    let destroyed = 0;
    const a = new GridAureliaAdapter();
    a.attached();
    a.rowsChanged([r('1')]);
    a.bindSlot(0, 0, () => destroyed++);
    a.detached();
    expect(destroyed).toBe(1);
    expect(a.subscriptions).toBe(0);
  });
});
