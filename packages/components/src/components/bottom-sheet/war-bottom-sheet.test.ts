import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { WarUITestMode } from '../../base/dev-warn.js';
import './war-bottom-sheet.js';
import {
  defineWarBottomSheet,
  type WarBottomSheet,
} from './war-bottom-sheet.js';
import { createBottomSheetDriver } from './sheet-driver.js';
import { createBottomSheetQueue } from './sheet-queue.js';
import { resolveDetents, settleDetent } from './sheet-geometry.js';

beforeAll(() => {
  WarUITestMode.instantTransitions = true;
});
afterEach(() => document.body.replaceChildren());

async function make(
  props: Partial<WarBottomSheet> = {},
  inner = '<p>Body</p>',
): Promise<WarBottomSheet> {
  const sheet = document.createElement('war-bottom-sheet');
  Object.assign(sheet, props);
  sheet.innerHTML = inner;
  document.body.append(sheet);
  await sheet.updateComplete;
  return sheet;
}

const points = { snapPoints: 'low:100px,mid:200px,high:400px' };

describe('sheet geometry', () => {
  it('sorts, clamps and deduplicates snap points', () => {
    const detents = resolveDetents(
      [
        { id: 'b', size: '80%' },
        { id: 'a', size: 10 },
        { id: 'x', size: 'nonsense' },
        { id: 'c', size: 5000 },
        { id: 'd', size: '2000px' },
      ],
      { available: 1000, min: 50 },
    );
    expect(detents.map((d) => [d.id, d.height])).toEqual([
      ['a', 50],
      ['b', 800],
      ['c', 1000],
    ]);
  });

  it('settles by distance, velocity and skip limit', () => {
    const detents = resolveDetents(
      [
        { id: 'low', size: 100 },
        { id: 'mid', size: 200 },
        { id: 'high', size: 400 },
      ],
      { available: 800 },
    );
    const base = { detents, start: 'low' };
    expect(settleDetent({ ...base, height: 140 })).toBe('low');
    expect(settleDetent({ ...base, height: 150 })).toBe('mid');
    expect(settleDetent({ ...base, height: 110, velocity: 2 })).toBe('mid');
    expect(settleDetent({ ...base, height: 390 })).toBe('mid');
    expect(settleDetent({ ...base, height: 390, maxSkip: 2 })).toBe('high');
    expect(settleDetent({ ...base, height: 20 })).toBeNull();
    expect(settleDetent({ ...base, height: 20, dismissible: false })).toBe(
      'low',
    );
  });
});

describe('war-bottom-sheet', () => {
  it('opens, reports state and closes with one event per change', async () => {
    const sheet = await make({ heading: 'Title' });
    const changes: boolean[] = [];
    sheet.addEventListener('war-open-change', (event) =>
      changes.push((event as CustomEvent<{ open: boolean }>).detail.open),
    );
    await Promise.all([sheet.openSheet(), sheet.openSheet()]);
    createBottomSheetDriver(sheet).expectState('open');
    await sheet.closeSheet();
    createBottomSheetDriver(sheet).expectState('closed');
    expect(changes).toEqual([true, false]);
  });

  it('steps detents from the keyboard and by swiping', async () => {
    const sheet = await make(points);
    const driver = createBottomSheetDriver(sheet);
    await driver.open();
    await sheet.updateComplete;
    driver.pressHandle('ArrowUp');
    expect(sheet.snapPoint).toBe('mid');
    driver.pressHandle('End');
    expect(sheet.height).toBe(400);
    driver.swipe(150);
    expect(sheet.snapPoint).toBe('mid');
    expect(sheet.snapTo('nope')).toEqual({ ok: false, reason: 'unknown' });
  });

  it('keeps a blocked or controlled sheet open', async () => {
    const sheet = await make({ dismissible: false });
    let attempts = 0;
    sheet.addEventListener('war-dismiss-attempt', () => attempts++);
    await sheet.openSheet();
    createBottomSheetDriver(sheet).clickBackdrop();
    expect([attempts, sheet.open]).toEqual([1, true]);
    sheet.dismissible = true;
    sheet.controlled = true;
    await sheet.closeSheet();
    expect(sheet.open).toBe(true);
  });

  it('resolves awaitable sessions through a queue', async () => {
    const sheet = await make();
    const queue = createBottomSheetQueue();
    const first = queue.open(sheet);
    const second = queue.open(sheet);
    expect(second.cancel()).toBe(true);
    await sheet.updateComplete;
    expect(sheet.completeWith('yes', sheet.sessionId - 1)).toBe(false);
    sheet.completeWith('yes');
    expect(await first.result).toMatchObject({
      cancelled: false,
      value: 'yes',
    });
    expect((await second.result).cancelled).toBe(true);
  });

  it('navigates panels and validates the current one', async () => {
    const sheet = await make(
      {},
      '<div data-war-panel="a"><input required></div><div data-war-panel="b">B</div>',
    );
    await sheet.openSheet();
    expect(sheet.next()).toBe(false);
    sheet.querySelector('input')!.value = 'x';
    expect(sheet.next()).toBe(true);
    expect(sheet.panel).toBe('b');
    expect(sheet.back()).toBe(true);
    expect(sheet.panel).toBe('a');
  });

  it('releases the page lock when removed and registers scoped tags', async () => {
    const sheet = await make();
    await sheet.openSheet();
    expect(document.documentElement.style.overflow).toBe('hidden');
    sheet.remove();
    expect(document.documentElement.style.overflow).toBe('');
    expect(defineWarBottomSheet('x-bottom-sheet')).toBe(true);
    expect(defineWarBottomSheet('x-bottom-sheet')).toBe(true);
  });
});
