import { expect, it, vi } from 'vitest';
import { GridConfigError } from './create-grid.js';
import {
  CapabilityUnsupportedError,
  createCapabilityPlan,
  listOperations,
} from './capability-plan.js';

const caps = {
  sort: true,
  filter: { text: { operators: ['contains', 'eq'] as const } },
};

it('resolves every operation to exactly one value and defaults to disabled', () => {
  const plan = createCapabilityPlan({ capabilities: caps });
  const entries = plan.getPlan().entries;
  expect(entries).toHaveLength(listOperations().length);
  for (const e of entries)
    expect(['server', 'client', 'disabled']).toContain(e.resolution);
  expect(plan.getOperation('sort')).toBe('server');
  expect(plan.getOperation('filter.text.contains')).toBe('server');
  expect(plan.getOperation('filter.date.between')).toBe('disabled');
  expect(plan.getOperation('group')).toBe('disabled');
  expect(plan.getOperation('nonsense')).toBe('disabled');
  expect(plan.getTooltip('group')).toContain('group');
  expect(plan.getTooltip('sort')).toBeUndefined();
});

it('applies each policy', () => {
  const client = createCapabilityPlan({
    capabilities: caps,
    unsupportedOperationPolicy: 'clientOnLoaded',
  });
  expect(client.getOperation('group')).toBe('client');
  expect(client.getIndicator(['group'])).toBe('Results cover loaded rows only');
  expect(client.getIndicator(['sort'])).toBeUndefined();
  const strict = createCapabilityPlan({
    capabilities: caps,
    unsupportedOperationPolicy: 'error',
  });
  expect(() => strict.assertOperation('group')).toThrow(
    CapabilityUnsupportedError,
  );
  expect(() => strict.assertOperation('sort')).not.toThrow();
  const off = createCapabilityPlan({ capabilities: caps });
  expect(() => off.assertOperation('group')).not.toThrow();
  expect(() =>
    createCapabilityPlan({ unsupportedOperationPolicy: 'x' as never }),
  ).toThrow(GridConfigError);
});

it('lets the more restrictive column override win', () => {
  const plan = createCapabilityPlan({
    capabilities: caps,
    columnOverrides: { name: { sort: 'disabled' }, id: { sort: 'server' } },
  });
  expect(plan.getOperation('sort', 'name')).toBe('disabled');
  expect(plan.getOperation('sort', 'id')).toBe('server');
  expect(plan.getOperation('sort')).toBe('server');
});

it('re-resolves on change, clears unsupported filters with a notice', () => {
  const onNotice = vi.fn();
  const onPlanResolved = vi.fn();
  const plan = createCapabilityPlan({
    capabilities: caps,
    onNotice,
    onPlanResolved,
  });
  plan.setFilter('name', 'filter.text.contains');
  plan.setCapabilities({ sort: true });
  expect(plan.getActiveFilters()).toEqual({});
  expect(onNotice).toHaveBeenCalledOnce();
  expect(onPlanResolved).toHaveBeenLastCalledWith(
    expect.objectContaining({ reason: 'changed' }),
  );
});

it('discovers capabilities, and falls back on timeout or failure', async () => {
  const plan = createCapabilityPlan({
    discover: () => Promise.resolve({ group: true }),
  });
  expect(plan.isDiscovering()).toBe(true);
  expect(await plan.ready()).toBe('discovered');
  expect(plan.getOperation('group')).toBe('server');
  const onNotice = vi.fn();
  const slow = createCapabilityPlan({
    capabilities: caps,
    discoveryTimeoutMs: 10,
    onNotice,
    discover: () => new Promise(() => undefined),
  });
  expect(await slow.ready()).toBe('fallback');
  expect(slow.getOperation('sort')).toBe('server');
  const failing = createCapabilityPlan({
    onNotice,
    discover: () => Promise.reject(new Error('down')),
  });
  expect(await failing.ready()).toBe('fallback');
  expect(onNotice).toHaveBeenCalledTimes(2);
  expect(await createCapabilityPlan().ready()).toBe('declared');
});
