import { afterEach, describe, expect, it } from 'vitest';
import { createGrid, getRow } from './property-grid-test-utils.js';
import type { WarPropertyGrid } from './war-property-grid.js';
import type { WarPropertyBeforeReset } from './reset-types.js';

afterEach(() => {
  document.body.innerHTML = '';
});

const open = async (props: Partial<WarPropertyGrid> = {}) => {
  const value = { deviceName: 'mine', licence: 'k', volume: 9 };
  const grid = await createGrid({
    value,
    descriptors: {
      deviceName: { defaultValue: 'device', excludeFromResetAll: true },
      licence: { defaultValue: '', resettable: false },
      volume: { defaultValue: 5 },
    },
    updateStrategy: 'mutate',
    showResetButton: 'always',
    ...props,
  });
  await grid.updateComplete;
  return { grid, value };
};

const listen = (
  grid: WarPropertyGrid,
  handle: (event: CustomEvent<WarPropertyBeforeReset>) => void,
) =>
  grid.addEventListener('war-before-reset', (event) =>
    handle(event as CustomEvent<WarPropertyBeforeReset>),
  );

describe('war-property-grid: reset policies', () => {
  it('PROP-A15-F18 a bulk reset keeps the protected ones', async () => {
    const { grid, value } = await open();
    const asked: unknown[] = [];
    listen(grid, ({ detail }) => asked.push([detail.scope, [...detail.paths]]));
    expect(await grid.resetAll()).toBe(true);
    expect(value).toEqual({ deviceName: 'mine', licence: 'k', volume: 5 });
    expect(asked).toEqual([['all', ['volume']]]);
    expect(grid.getResetResult()).toEqual({
      scope: 'all',
      reset: ['volume'],
      skipped: ['deviceName', 'licence'],
      failed: [],
    });
  });

  it('PROP-A15-F18 one property: excluded resets, fixed does not', async () => {
    const { grid, value } = await open();
    expect(await grid.resetToDefault('deviceName')).toBe(true);
    expect(await grid.resetToDefault('licence')).toBe(false);
    expect(await grid.revertToOriginal('licence')).toBe(false);
    expect(value).toEqual({ deviceName: 'device', licence: 'k', volume: 9 });
    expect(getRow(grid, 'licence').querySelector('[part="reset"]')).toBeNull();
  });

  it.each([
    ['preventDefault', (event: Event) => event.preventDefault()],
    [
      'a later answer',
      (event: CustomEvent<WarPropertyBeforeReset>) =>
        event.detail.waitUntil(Promise.resolve(false)),
    ],
  ])('PROP-A15-F18 %s cancels without a trace', async (_, veto) => {
    const { grid, value } = await open();
    listen(grid, veto);
    expect(await grid.resetAll()).toBe(false);
    expect(value.volume).toBe(9);
    expect(grid.canUndo).toBe(false);
    expect(grid.getResetResult()!.reset).toEqual([]);
  });

  it('PROP-A15-F18 a handler takes paths out', async () => {
    const { grid, value } = await open();
    listen(grid, ({ detail }) => detail.paths.splice(0));
    await grid.reset();
    expect(value.volume).toBe(9);
    expect(grid.getResetResult()!.skipped).toContain('volume');
  });
});
