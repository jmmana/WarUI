import { afterEach, describe, expect, it, vi } from 'vitest';
import { createPlayer, loadMediaStubs } from './video-player-testkit.js';
import {
  debugOverlay,
  getDebugResources,
  toggleDebugOverlay,
} from './debug-overlay.js';
import type { WarVideoPlayer } from './war-video-player.js';

loadMediaStubs();

const getBox = (player: WarVideoPlayer) =>
  player.renderRoot.querySelector<HTMLElement>('.war-video-debug');
const getRow = (player: WarVideoPlayer, name: string) =>
  getBox(player)?.querySelector(`[data-metric="${name}"]`)?.textContent;

const NONE = {
  overlays: 0,
  timers: 0,
  listeners: 0,
  observers: 0,
  controllers: 0,
  nodes: 0,
};

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  document.body.replaceChildren();
});

describe('video debug overlay', () => {
  it('leaves no resources and no DOM once turned off', async () => {
    const player = await createPlayer();
    expect(toggleDebugOverlay(player)).toBe(true);
    expect(getDebugResources()).toMatchObject({ overlays: 1, timers: 1 });
    expect(toggleDebugOverlay(player)).toBe(false);
    expect(getDebugResources()).toEqual(NONE);
    expect(getBox(player)).toBeNull();
    expect(
      player.renderRoot.querySelectorAll('style + .war-video-debug'),
    ).toHaveLength(0);
  });

  it('turns itself off when the player leaves the page', async () => {
    const player = await createPlayer();
    toggleDebugOverlay(player);
    player.remove();
    expect(getDebugResources()).toEqual(NONE);
  });

  it('counts the renders of the player, not its own redraws', async () => {
    const player = await createPlayer();
    vi.useFakeTimers();
    toggleDebugOverlay(player, true);
    vi.advanceTimersByTime(2000);
    expect(getRow(player, 'fps')).toContain('0 renders/s, 0 total');
    player.label = 'Trailer';
    await player.updateComplete;
    vi.advanceTimersByTime(500);
    expect(getRow(player, 'fps')).toContain('2 renders/s, 1 total');
    toggleDebugOverlay(player, false);
  });

  it('redraws only once per interval', async () => {
    const player = await createPlayer();
    vi.useFakeTimers();
    toggleDebugOverlay(player, true);
    player.dispatchEvent(new CustomEvent('war-pause'));
    expect(getRow(player, 'fps')).toContain('last event none');
    vi.advanceTimersByTime(debugOverlay.interval);
    expect(getRow(player, 'fps')).toContain('last event pause');
    toggleDebugOverlay(player, false);
  });

  it('divides by the time that really passed, and starts at 0', async () => {
    const player = await createPlayer();
    vi.useFakeTimers();
    toggleDebugOverlay(player, true);
    expect(getRow(player, 'fps')).toContain('0 renders/s');
    for (const label of ['one', 'two', 'three', 'four']) {
      player.label = label;
      await player.updateComplete;
    }
    // A busy page: the timer fires 4 seconds after the first draw.
    const late = performance.now() + 4000;
    vi.spyOn(performance, 'now').mockReturnValue(late);
    vi.advanceTimersByTime(debugOverlay.interval);
    expect(getRow(player, 'fps')).toContain('1 renders/s, 4 total');
    toggleDebugOverlay(player, false);
  });

  it.each([
    [0, 100],
    [-5, 100],
    [Number.NaN, 500],
    [Number.POSITIVE_INFINITY, 500],
    [250, 250],
  ])('uses a sane timer for interval %s', async (interval, delay) => {
    const player = await createPlayer();
    const timer = vi.spyOn(globalThis, 'setInterval');
    toggleDebugOverlay(player, true, { interval });
    expect(timer).toHaveBeenLastCalledWith(expect.any(Function), delay);
    toggleDebugOverlay(player, false);
  });

  it('applies the position, the metrics and the data saver option', async () => {
    const player = await createPlayer();
    toggleDebugOverlay(player, true, {
      position: 'bottom-left',
      metrics: ['profiles'],
      dataSaver: true,
    });
    const box = getBox(player)!;
    expect([box.style.bottom, box.style.left]).toEqual(['4px', '4px']);
    expect(
      [...box.children].map((row) => row.getAttribute('data-metric')),
    ).toEqual(['state', 'profiles']);
    expect(getRow(player, 'profiles')).toContain('data saver simulated');
    toggleDebugOverlay(player, false);
  });

  it('is hidden from screen readers unless asked to be a region', async () => {
    const player = await createPlayer();
    toggleDebugOverlay(player, true);
    expect(getBox(player)!.getAttribute('aria-hidden')).toBe('true');
    toggleDebugOverlay(player, true, { accessible: true });
    expect(getBox(player)!.getAttribute('role')).toBe('region');
    expect(getBox(player)!.hasAttribute('aria-hidden')).toBe(false);
    toggleDebugOverlay(player, false);
  });

  it('collapses to a badge on a narrow player', async () => {
    const player = await createPlayer();
    Object.defineProperty(player, 'offsetWidth', { value: 150 });
    toggleDebugOverlay(player, true);
    expect(getBox(player)!.hasAttribute('data-badge')).toBe(true);
    expect(getBox(player)!.children).toHaveLength(1);
    toggleDebugOverlay(player, false);
  });

  it('warns in a production build', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    vi.stubEnv('NODE_ENV', 'production');
    const player = await createPlayer();
    toggleDebugOverlay(player, true);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('production'));
    toggleDebugOverlay(player, false);
  });
});
