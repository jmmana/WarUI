import { beforeEach, describe, expect, it } from 'vitest';
import { GridService } from './ember-adapter.js';

const issues = [
  { id: '1', title: 'Crash' },
  { id: '2', title: 'Bug in grid' },
  { id: '3', title: 'Bug list' },
];
beforeEach(() => {
  GridService.instances = 0;
});
describe('ember adapter', () => {
  it('a tracked filter change renders once', () => {
    const s = new GridService(issues);
    s.setFilter('bug');
    s.setFilter('bug');
    expect(s.renders).toBe(1);
    expect(s.keyedRows().map((r) => r.id)).toEqual(['2', '3']);
  });
  it('header sort emits a typed descriptor and reorders keyed rows', () => {
    const s = new GridService(issues);
    expect(s.headerSort('title')).toEqual({ column: 'title', dir: 'asc' });
    expect(s.keyedRows()[0]?.id).toBe('2');
    expect(s.headerSort('title').dir).toBe('desc');
  });
  it('route leave and return keeps one instance', () => {
    const s = new GridService(issues);
    s.enter();
    s.leave();
    s.enter();
    s.enter();
    expect(GridService.instances).toBe(1);
  });
});
