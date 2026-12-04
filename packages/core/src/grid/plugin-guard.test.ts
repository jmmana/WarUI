import { expect, it, vi } from 'vitest';
import { createPluginGuard } from './plugin-guard.js';

const boom = new Error('boom');
const fail = () => {
  throw boom;
};

it('quarantines by default and attributes the error', () => {
  const onError = vi.fn();
  const guard = createPluginGuard({ onError });
  expect(guard.run('p', 'sort', fail)).toBeUndefined();
  expect(onError).toHaveBeenCalledWith({
    source: { pluginId: 'p', hook: 'sort' },
    error: boom,
    quarantined: true,
  });
  expect(guard.getQuarantinedPlugins()).toEqual(['p']);
  const fn = vi.fn();
  guard.run('p', 'sort', fn);
  expect(fn).not.toHaveBeenCalled();
});

it('re-enables a quarantined plugin', () => {
  const guard = createPluginGuard();
  guard.run('p', 'x', fail);
  expect(guard.reenablePlugin('p')).toBe(true);
  expect(guard.run('p', 'x', () => 5)).toBe(5);
});

it('report keeps the plugin running; rethrow surfaces the error', () => {
  const report = createPluginGuard({ errorPolicy: 'report' });
  report.run('p', 'x', fail);
  expect(report.isQuarantined('p')).toBe(false);
  const rethrow = createPluginGuard({ errorPolicy: 'rethrow' });
  expect(() => rethrow.run('p', 'x', fail)).toThrow(boom);
});

it('rolls back only the failing plugin contributions', () => {
  const guard = createPluginGuard();
  const mine = vi.fn();
  const other = vi.fn();
  guard.run('good', 'setup', (c) => c.contribute(other));
  guard.run('bad', 'setup', (c) => {
    c.contribute(mine);
    throw boom;
  });
  expect(mine).toHaveBeenCalledTimes(1);
  expect(other).not.toHaveBeenCalled();
});

it('survives a throwing error listener and checks invariants', () => {
  const checkInvariants = vi.fn();
  const onQuarantine = vi.fn();
  const guard = createPluginGuard({
    onError: () => {
      throw new Error('listener');
    },
    checkInvariants,
    onQuarantine,
  });
  expect(() => guard.run('p', 'x', fail)).not.toThrow();
  expect(checkInvariants).toHaveBeenCalled();
  expect(onQuarantine).toHaveBeenCalledWith('p');
});

it('reports a violated invariant as a core error', () => {
  const onError = vi.fn();
  const guard = createPluginGuard({
    errorPolicy: 'report',
    onError,
    checkInvariants: () => {
      throw new Error('broken');
    },
  });
  guard.run('p', 'x', fail);
  expect((onError.mock.calls[1]?.[0] as { source: unknown }).source).toEqual({
    pluginId: 'core',
    hook: 'invariants',
  });
});

it('rate limits report floods', () => {
  let t = 0;
  const onError = vi.fn();
  const guard = createPluginGuard({
    errorPolicy: 'report',
    onError,
    maxReportsPerWindow: 3,
    now: () => t,
  });
  for (let i = 0; i < 10; i++) guard.run('p', 'x', fail);
  expect(onError).toHaveBeenCalledTimes(3);
  expect(guard.getDroppedReports()).toBe(7);
  t = 5000;
  guard.run('p', 'x', fail);
  expect(onError).toHaveBeenCalledTimes(4);
});
