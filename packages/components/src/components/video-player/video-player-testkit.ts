/** Helpers of the video player tests. */
import { vi, beforeEach, afterEach } from 'vitest';
import './full.js';
import './locales/es.js';
import type { WarVideoPlayer } from './war-video-player.js';

export const SOURCES = [
  { src: 'a.webm', type: 'video/webm' },
  { src: 'a.mp4', type: 'video/mp4' },
];

/** The test DOM plays nothing: media states are set by hand. */
export function loadMediaStubs(): void {
  beforeEach(() => {
    const proto = HTMLMediaElement.prototype;
    vi.spyOn(proto, 'load').mockImplementation(() => {});
    vi.spyOn(proto, 'pause').mockImplementation(() => {});
    vi.spyOn(proto, 'play').mockResolvedValue();
  });
  afterEach(() => {
    document.body.innerHTML = '';
    vi.restoreAllMocks();
    vi.useRealTimers();
  });
}

export async function create(
  properties: Partial<WarVideoPlayer> = {},
): Promise<WarVideoPlayer> {
  const player = document.createElement('war-video-player');
  Object.assign(player, { sources: SOURCES, ...properties });
  document.body.append(player);
  await player.updateComplete;
  return player;
}

export const find = <T extends Element = HTMLElement>(
  player: WarVideoPlayer,
  selector: string,
): T | null => player.shadowRoot!.querySelector<T>(selector);

export const sources = (player: WarVideoPlayer): string[] =>
  Array.from(player.media!.querySelectorAll('source'), (item) =>
    item.getAttribute('src')!,
  );

/** Gives the video a length and a position that the test can move. */
export function fakeClock(
  player: WarVideoPlayer,
  duration = 100,
): HTMLVideoElement {
  const video = player.media!;
  let position = 0;
  Object.defineProperties(video, {
    duration: { configurable: true, get: () => duration },
    readyState: { configurable: true, get: () => 4 },
    paused: { configurable: true, get: () => false },
    currentTime: {
      configurable: true,
      get: () => position,
      set: (value: number) => {
        position = value;
      },
    },
  });
  return video;
}

export async function send(
  player: WarVideoPlayer,
  type: string,
): Promise<void> {
  player.media!.dispatchEvent(new Event(type));
  await player.updateComplete;
}

export function press(target: Element, key: string): KeyboardEvent {
  const event = new KeyboardEvent('keydown', {
    key,
    bubbles: true,
    composed: true,
    cancelable: true,
  });
  target.dispatchEvent(event);
  return event;
}
