import { describe, expect, it } from 'vitest';
import {
  GridLightningComponent,
  type GridLightningChange,
  type GridLightningHost,
} from './lightning-component.js';

function host() {
  const events: GridLightningChange[] = [];
  const ls = new Set<unknown>();
  const h: GridLightningHost = {
    addEventListener: (_t, fn) => ls.add(fn),
    removeEventListener: (_t, fn) => ls.delete(fn),
    dispatch: (_t, d) => events.push(d),
  };
  return { h, events, ls };
}
describe('lightning component', () => {
  it('dispatches one event per edit with key and status', () => {
    const { h, events } = host();
    const c = new GridLightningComponent(h);
    c.rows = [{ key: 'C-1', status: 'New' }];
    c.edit('C-1', 'Closed');
    expect(events).toEqual([{ key: 'C-1', status: 'Closed' }]);
  });
  it('siblings sort and edit independently', () => {
    const a = new GridLightningComponent(host().h);
    const b = new GridLightningComponent(host().h);
    a.rows = [
      { key: 'b', status: 'x' },
      { key: 'a', status: 'y' },
    ];
    b.rows = [
      { key: 'b', status: 'x' },
      { key: 'a', status: 'y' },
    ];
    a.sort('key');
    a.edit('a', 'z');
    expect(b.rows.map((r) => r.key)).toEqual(['b', 'a']);
    expect(b.rows[1]?.status).toBe('y');
  });
  it('reconnect leaves one active listener', () => {
    const { h, ls } = host();
    const c = new GridLightningComponent(h);
    c.connectedCallback();
    c.connectedCallback();
    c.disconnectedCallback();
    c.connectedCallback();
    expect(ls.size).toBe(1);
    c.disconnectedCallback();
    expect(ls.size).toBe(0);
  });
});
