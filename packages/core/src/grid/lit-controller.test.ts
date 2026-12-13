import { describe, expect, it } from 'vitest';
import { GridReactiveController } from './lit-controller.js';

function setup() {
  let updates = 0;
  const host = {
    addController: () => undefined,
    requestUpdate: () => void updates++,
  };
  const c = new GridReactiveController(host);
  return { c, updates: () => updates };
}
describe('lit controller', () => {
  it('data change schedules a host update', () => {
    const { c, updates } = setup();
    c.setRows([{ id: '1', name: 'b' }]);
    expect(updates()).toBe(1);
  });
  it('sorting updates order and header state', () => {
    const { c } = setup();
    c.setRows([
      { id: '1', name: 'b' },
      { id: '2', name: 'a' },
    ]);
    c.sort('asc');
    expect(c.rows.map((r) => r.id)).toEqual(['2', '1']);
    expect(c.headerState()).toBe('aria-sort=ascending');
  });
  it('reconnect yields one subscription per slice', () => {
    const { c } = setup();
    c.hostConnected();
    c.hostDisconnected();
    c.hostConnected();
    c.hostConnected();
    expect(c.subscriptions).toBe(2);
  });
});
