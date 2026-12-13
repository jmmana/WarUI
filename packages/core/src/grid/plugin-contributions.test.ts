import { describe, expect, it } from 'vitest';
import { createPluginContributions } from './plugin-contributions.js';

describe('GRID-A26-F16 plugin extension points', () => {
  it('orders contributions by priority, rejects duplicate ids and removes them on dispose', () => {
    const c = createPluginContributions();
    c.contribute('p1', 'toolbar', { id: 'b', label: 'B', priority: 20 });
    c.contribute('p2', 'toolbar', { id: 'a', label: 'A', priority: 10 });
    expect(c.contribute('p2', 'toolbar', { id: 'a', label: 'dup' })).toEqual({
      ok: false,
      reason: 'duplicate',
    });
    expect(c.render('toolbar')).toEqual(['A', 'B']);
    c.dispose('p2');
    expect(c.render('toolbar')).toEqual(['B']);
    expect(c.items('contextMenu')).toEqual([]);
  });
  it('skips a contribution that throws and reports it', () => {
    const errors: string[] = [];
    const c = createPluginContributions({ onError: (id) => errors.push(id) });
    c.contribute('p1', 'statusPanel', {
      id: 'x',
      label: 'X',
      render: () => {
        throw new Error('bad');
      },
    });
    c.contribute('p1', 'statusPanel', { id: 'y', label: 'Y' });
    expect(c.render('statusPanel')).toEqual(['Y']);
    expect(errors).toEqual(['p1']);
  });
  it('requires a namespace prefix and refuses core event names', () => {
    const c = createPluginContributions({
      coreEvents: ['sortChanged', 'core:ready'],
    });
    const got: unknown[] = [];
    c.on('acme:done', (p) => got.push(p));
    expect(c.emit('acme', 'acme:done', 1)).toEqual({ ok: true });
    expect(c.emit('acme', 'done')).toEqual({ ok: false, reason: 'namespace' });
    expect(c.emit('acme', 'sortChanged')).toEqual({
      ok: false,
      reason: 'core-collision',
    });
    expect(c.emit('acme', 'core:ready')).toEqual({
      ok: false,
      reason: 'core-collision',
    });
    expect(got).toEqual([1]);
  });
});
