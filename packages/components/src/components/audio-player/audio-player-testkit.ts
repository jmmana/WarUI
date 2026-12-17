/// <reference types="vite/client" />
import type { WarAudioPlayer } from './war-audio-player.js';
import * as audioPlayerModel from './audio-player-model.js';
import { createAudioController as audioPlayerHeadless } from './audio-player-controller.js';

export { audioPlayerHeadless, audioPlayerModel };
import { audioPlayerFake, type AudioPlayerFake } from './audio-player-fake.js';
export * from './audio-player-fake.js';
export * from './audio-player-stubs.js';

export interface AudioPlayerLog {
  n(name: string): number;
  d(name: string): Record<string, unknown>;
  all: { name: string; detail: Record<string, unknown> }[];
}

const names = [
  'play', 'pause', 'ended', 'seek', 'timeupdate', 'waiting', 'canplay', 'error', 'chapter-change',
  'cue-change', 'track-change', 'milestone', 'listen-time', 'autoplay-blocked', 'volumechange',
  'ratechange', 'loop-change', 'source-fallback', 'download', 'shuffle-change', 'queue-change',
  'crossfade-start', 'stream-quality-change', 'sleep', 'eq-change', 'clip-change', 'track-favorite',
  'file-drop', 'cue-point', 'output-device-change', 'metadata-loaded', 'peaks-ready', 'dismiss',
  'expand-change', 'first-play', 'bookmark-add', 'annotation-select', 'speaker-filter', 'ad-change',
  'announce', 'interaction', 'locale-change',
];

/** Records the events of a player. */
export function audioPlayerLog(s: WarAudioPlayer): AudioPlayerLog {
  const all: AudioPlayerLog['all'] = [];
  for (const name of names)
    s.addEventListener(`war-${name}`, (e) =>
      all.push({ name: `war-${name}`, detail: ((e as CustomEvent).detail ?? {}) as Record<string, unknown> }),
    );
  return {
    all,
    n: (name) => all.filter((x) => x.name === name).length,
    d: (name) => all.filter((x) => x.name === name).at(-1)?.detail ?? {},
  };
}

export async function audioPlayerSettle(s: WarAudioPlayer): Promise<void> {
  await new Promise((done) => setTimeout(done, 0));
  await s.updateComplete;
}

export function audioPlayerQuery(s: WarAudioPlayer, selector: string): HTMLElement {
  return s.shadowRoot?.querySelector(selector) as HTMLElement;
}

export function audioPlayerQueryAll(s: WarAudioPlayer, selector: string): HTMLElement[] {
  return [...(s.shadowRoot?.querySelectorAll(selector) ?? [])] as HTMLElement[];
}

export async function audioPlayerPress(
  s: WarAudioPlayer,
  selector: string,
  key: string,
  init: KeyboardEventInit = {},
): Promise<void> {
  const target = selector ? audioPlayerQuery(s, selector) : (s.shadowRoot?.querySelector('.root') as HTMLElement);
  target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, composed: true, cancelable: true, ...init }));
  await audioPlayerSettle(s);
}

export interface AudioPlayerBench {
  s: WarAudioPlayer;
  F: AudioPlayerFake;
  log: AudioPlayerLog;
}

/** Creates a player with a fake audio element, 100 seconds long. */
export async function audioPlayerMake(props: Record<string, unknown> = {}): Promise<AudioPlayerBench> {
  const s = document.createElement('war-audio-player');
  const F = audioPlayerFake(s);
  const log = audioPlayerLog(s);
  Object.assign(s, { src: 'a.mp3', label: 'Player', autoGeneratePeaks: false }, props);
  document.body.append(s);
  await s.updateComplete;
  F.meta(100);
  await audioPlayerSettle(s);
  return { s, F, log };
}

/** A plain object of the visible state, for logs and snapshots. */
export function audioPlayerSnapshot(s: WarAudioPlayer): Record<string, unknown> {
  return {
    state: s.state,
    playing: s.playing,
    currentTime: s.currentTime,
    duration: s.duration,
    volume: s.volume,
    muted: s.muted,
    rate: s.playbackRate,
    track: s.activeTrackIndex,
    chapter: s.currentChapter,
    cue: s.activeCue,
  };
}


/** Drives a player over its fake audio element, step by step. */
export function audioPlayerDriver(s: WarAudioPlayer, F: AudioPlayerFake) {
  return {
    advance: (seconds: number) => F.tick(F.time + seconds),
    stall: () => F.emit('waiting'),
    recover: () => F.emit('canplay'),
    finish: () => F.end(),
    fail: (code = 4) => F.fail(code),
    press: async (selector: string) => {
      audioPlayerQuery(s, selector).click();
      await audioPlayerSettle(s);
    },
  };
}
