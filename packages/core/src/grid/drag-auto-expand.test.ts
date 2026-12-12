import { expect, it } from 'vitest';
import { createDragAutoExpand } from './drag-auto-expand.js';

const setup = (extra = {}) => {
  const open = new Set<string>(['user']);
  const timers: (() => void)[] = [];
  const ae = createDragAutoExpand({
    delay: 500,
    collapseOnLeave: true,
    restoreOnCancel: true,
    isExpanded: (id) => open.has(id),
    expand: (id) => open.add(id),
    collapse: (id) => open.delete(id),
    schedule: (fn) => {
      timers.push(fn);
      return () => timers.splice(timers.indexOf(fn), 1);
    },
    ...extra,
  });
  return { ae, open, timers };
};
it('expands after the delay and closes on leave, never closing user-opened parents', () => {
  const { ae, open, timers } = setup();
  ae.hover('a');
  expect(open.has('a')).toBe(false);
  timers.shift()!();
  expect(open.has('a')).toBe(true);
  ae.hover('user');
  expect(open.has('a')).toBe(false);
  expect(open.has('user')).toBe(true);
});
it('restores on cancel and keeps on drop', () => {
  const a = setup();
  a.ae.hover('a');
  a.timers.shift()!();
  a.ae.cancel();
  expect(a.open.has('a')).toBe(false);
  const b = setup();
  b.ae.hover('a');
  b.timers.shift()!();
  b.ae.drop();
  expect(b.open.has('a')).toBe(true);
});
it('waits for lazy children and reports a load failure', async () => {
  const ok = setup({ loadChildren: () => Promise.resolve() });
  ok.ae.hover('a');
  ok.timers.shift()!();
  expect(ok.ae.showsDropTargets('a')).toBe(false);
  await Promise.resolve();
  expect(ok.ae.showsDropTargets('a')).toBe(true);
  const bad = setup({
    loadChildren: () => Promise.reject(new Error('offline')),
  });
  bad.ae.hover('b');
  bad.timers.shift()!();
  await Promise.resolve();
  expect(bad.ae.error()).toBe('offline');
  expect(bad.open.has('b')).toBe(false);
});
