/// <reference types="vite/client" />
import type { WarAudioPlayer } from './war-audio-player.js';
import * as audioPlayerModel from './audio-player-model.js';
import { createAudioController as audioPlayerHeadless } from './audio-player-controller.js';

export { audioPlayerHeadless, audioPlayerModel };
import { getAudioPlayerFake, type AudioPlayerFake } from './audio-player-testkit-fake.js';

export { getAudioPlayerFake, type AudioPlayerFake };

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
export async function createAudioPlayerBench(props: Record<string, unknown> = {}): Promise<AudioPlayerBench> {
  const s = document.createElement('war-audio-player');
  const F = getAudioPlayerFake(s);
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

/** A small fake of the Web Audio graph. */
export function audioPlayerFakeContext(level = 0.5): AudioContext {
  const node = () => ({ connect: () => undefined, disconnect: () => undefined });
  const ctx = {
    destination: node(),
    createMediaElementSource: () => node(),
    createAnalyser: () => ({
      ...node(),
      fftSize: 256,
      smoothingTimeConstant: 0.8,
      frequencyBinCount: 16,
      getByteFrequencyData: (a: Uint8Array) => a.fill(Math.round(level * 255)),
      getFloatTimeDomainData: (a: Float32Array) => a.fill(level),
    }),
    createBiquadFilter: () => ({ ...node(), type: '', frequency: { value: 0 }, gain: { value: 0 } }),
    decodeAudioData: () =>
      Promise.resolve({ getChannelData: () => new Float32Array([0, 0.5, -1, 0.25]) }),
    close: () => Promise.resolve(),
  };
  return ctx as unknown as AudioContext;
}

/** Replaces fetch with canned answers; returns the restore function. */
export function audioPlayerStubFetch(answers: Record<string, string | ArrayBuffer>): () => void {
  const g = globalThis as unknown as { fetch: unknown };
  const original = g.fetch;
  g.fetch = (url: string) => {
    const body = answers[String(url)];
    if (body === undefined) return Promise.reject(new Error(`No stub for ${String(url)}`));
    return Promise.resolve({
      ok: true,
      text: () => Promise.resolve(typeof body === 'string' ? body : ''),
      arrayBuffer: () =>
        Promise.resolve(typeof body === 'string' ? new TextEncoder().encode(body).buffer : body),
      blob: () => Promise.resolve(new Blob([typeof body === 'string' ? body : new Uint8Array(body)])),
    });
  };
  return () => {
    g.fetch = original;
  };
}

/** A fake navigator.mediaSession; returns what was registered. */
export function audioPlayerStubMediaSession(): {
  handlers: Record<string, () => void>;
  session: { metadata: Record<string, unknown> | null; playbackState: string };
  restore: () => void;
} {
  const handlers: Record<string, () => void> = {};
  const session = {
    metadata: null as Record<string, unknown> | null,
    playbackState: 'none',
    setActionHandler: (name: string, fn: () => void) => {
      handlers[name] = fn;
    },
  };
  const g = globalThis as unknown as { MediaMetadata?: unknown };
  const had = g.MediaMetadata;
  g.MediaMetadata = class {
    constructor(init: Record<string, unknown>) {
      Object.assign(this, init);
    }
  };
  Object.defineProperty(navigator, 'mediaSession', { value: session, configurable: true });
  return {
    handlers,
    session,
    restore: () => {
      g.MediaMetadata = had;
      Reflect.deleteProperty(navigator, 'mediaSession');
    },
  };
}

const wrapperSources = import.meta.glob<string>(
  [
    '../../../../react/src/generated/WarAudioPlayer.tsx',
    '../../../../angular/src/generated/WarAudioPlayer.ts',
    '../../../../vue/src/generated/WarAudioPlayer.ts',
    '../../../../../dotnet/src/WarUI.Blazor/Generated/WarAudioPlayer.razor.cs',
  ],
  { query: '?raw', import: 'default', eager: true },
);

/** The generated source of a framework wrapper. */
export function audioPlayerWrapper(kind: 'react' | 'angular' | 'vue' | 'blazor'): string {
  const hit = Object.entries(wrapperSources).find(([path]) =>
    kind === 'react'
      ? path.includes('/react/')
      : kind === 'angular'
        ? path.includes('/angular/')
        : kind === 'vue'
          ? path.includes('/vue/')
          : path.includes('dotnet'),
  );
  return hit?.[1] ?? '';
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
export { getAudioPlayerFake as audioPlayerFake };
export { createAudioPlayerBench as audioPlayerMake };
