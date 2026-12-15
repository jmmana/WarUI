import { describe, expect, it, vi } from 'vitest';
import { createAnnouncer, shouldAnnounce } from './announce.js';
import {
  inlineSide,
  isVerticalWritingMode,
  resolveDirection,
} from './direction.js';
import { formatDate, formatNumber } from './format.js';
import { renderWindow } from './lazy-render.js';
import { applyMotion, motionEnabled } from './motion.js';
import { applyPalette, resolvePalette } from './palette.js';
import {
  readJson,
  readStored,
  storageKey,
  writeStored,
} from './persistence.js';
import { apply, testIdFor } from './test-hooks.js';
import { applyTouchTargets, belowTouchTarget } from './touch-targets.js';
import { runValidators } from './validation.js';

const memory = () => {
  const data = new Map<string, string>();
  return {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
    removeItem: (k: string) => void data.delete(k),
  };
};

describe('shared features', () => {
  it('persists values and survives blocked storage', () => {
    const s = memory();
    expect(storageKey('war-x', 'k', 'ws')).toBe('war-x:k:ws');
    expect(storageKey('war-x', 'k')).toBe('war-x:k');
    expect(writeStored(s, 'a', '{"p":1}')).toBe(true);
    expect(readJson<{ p: number }>(s, 'a')).toEqual({ p: 1 });
    writeStored(s, 'a', null);
    expect(readStored(s, 'a')).toBeNull();
    s.setItem('bad', '{');
    expect(readJson(s, 'bad')).toBeNull();
    const blocked = {
      getItem: () => {
        throw new Error('x');
      },
      setItem: () => {
        throw new Error('x');
      },
      removeItem: () => {
        throw new Error('x');
      },
    };
    expect(readStored(blocked, 'a')).toBeNull();
    expect(writeStored(blocked, 'a', '1')).toBe(false);
    expect(writeStored(undefined, 'a', '1')).toBe(false);
  });

  it('formats numbers and dates from locale options', () => {
    expect(formatNumber(1234.5, { locale: 'en-US' })).toBe('1,234.5');
    expect(formatNumber(5, { locale: 'en-US', currency: 'USD' })).toBe('$5.00');
    expect(
      formatNumber(
        3,
        { locale: 'en-US', unit: 'kilometer' },
        { unitDisplay: 'narrow' },
      ),
    ).toBe('3km');
    const d = new Date(Date.UTC(2026, 0, 2, 15, 0));
    expect(
      formatDate(
        d,
        { locale: 'en-US', timeZone: 'UTC', clock: '24' },
        { timeStyle: 'short' },
      ),
    ).toBe('15:00');
    expect(
      formatDate(
        d,
        { locale: 'en-US', timeZone: 'UTC', clock: '12' },
        { timeStyle: 'short' },
      ),
    ).toMatch(/3:00\sPM/);
  });

  it('decides motion', () => {
    const reduce = { matchMedia: () => ({ matches: true }) };
    const none = { matchMedia: () => ({ matches: false }) };
    expect(motionEnabled({ testMode: true }, none)).toBe(false);
    expect(motionEnabled({ animation: 'off' }, none)).toBe(false);
    expect(motionEnabled({}, reduce)).toBe(false);
    expect(motionEnabled({ motion: 'full' }, reduce)).toBe(true);
    const style = document.createElement('div').style;
    expect(applyMotion({ style }, none)).toBe(true);
    expect(style.getPropertyValue('--war-motion-scale')).toBe('1');
  });

  it('resolves direction and writing mode', () => {
    const el = document.createElement('div');
    expect(resolveDirection('rtl', el)).toBe('rtl');
    el.dir = 'rtl';
    expect(resolveDirection('auto', el)).toBe('rtl');
    expect(resolveDirection(undefined, document.createElement('p'))).toBe(
      'ltr',
    );
    expect(isVerticalWritingMode('vertical-rl')).toBe(true);
    expect(isVerticalWritingMode('horizontal-tb')).toBe(false);
    expect(inlineSide('start', 'rtl')).toBe('right');
    expect(inlineSide('end', 'ltr')).toBe('right');
  });

  it('applies palettes', () => {
    expect(resolvePalette('x', ['a', 'b'] as const, 'a')).toBe('a');
    expect(resolvePalette('b', ['a', 'b'] as const, 'a')).toBe('b');
    const el = document.createElement('div');
    applyPalette(el, 'warm');
    expect(el.getAttribute('data-palette')).toBe('warm');
    applyPalette(el, 'default');
    expect(el.hasAttribute('data-palette')).toBe(false);
  });

  it('marks touch targets', () => {
    const el = document.createElement('div');
    applyTouchTargets(el, true);
    expect(el.hasAttribute('touch-targets')).toBe(true);
    applyTouchTargets(el, false);
    expect(el.hasAttribute('touch-targets')).toBe(false);
    expect(belowTouchTarget({ width: 30, height: 50 })).toBe(true);
    expect(belowTouchTarget({ width: 44, height: 44 })).toBe(false);
  });

  it('groups announcements', () => {
    vi.useFakeTimers();
    const send = vi.fn();
    const a = createAnnouncer(send, 100);
    a.push('one');
    a.push('two');
    vi.advanceTimersByTime(100);
    expect(send).toHaveBeenCalledWith('one. two');
    a.push('x');
    a.cancel();
    vi.advanceTimersByTime(200);
    expect(send).toHaveBeenCalledTimes(1);
    vi.useRealTimers();
    expect(shouldAnnounce('off')).toBe(false);
    expect(shouldAnnounce('minimal', 'verbose')).toBe(false);
    expect(shouldAnnounce('verbose', 'verbose')).toBe(true);
  });

  it('windows long lists by budget', () => {
    const items = [1, 2, 3, 4, 5];
    expect(renderWindow(items, 3)).toEqual({ visible: [1, 2, 3], deferred: 2 });
    expect(renderWindow(items, 10).deferred).toBe(0);
    expect(renderWindow(items, 3, false).deferred).toBe(0);
    expect(renderWindow(items, undefined).deferred).toBe(0);
  });

  it('sets test hooks', () => {
    const host = document.createElement('div');
    host.attachShadow({ mode: 'open' }).innerHTML = '<i part="a b"></i>';
    apply({
      testMode: true,
      testId: 't',
      style: host.style,
      renderRoot: host.shadowRoot!,
    });
    expect(host.style.getPropertyValue('--war-motion-scale')).toBe('0');
    expect(
      host.shadowRoot!.querySelector('i')!.getAttribute('data-testid'),
    ).toBe('t-b');
    expect(testIdFor('t', 'x')).toBe('t-x');
    expect(testIdFor(null, 'x')).toBeUndefined();
  });

  it('runs validators in order', async () => {
    const ok = () => '';
    const bad = () => 'bad';
    const never = vi.fn(() => 'later');
    expect(await runValidators('v', [ok, bad, never])).toBe('bad');
    expect(never).not.toHaveBeenCalled();
    expect(await runValidators('v', [() => Promise.resolve(false)])).toBe(
      'invalid',
    );
    expect(await runValidators('v', undefined)).toBe('');
  });
});
