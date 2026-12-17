import type { WarAudioPlayer } from './war-audio-player.js';
import { nothing, type PropertyValues, type TemplateResult } from 'lit';
import type { WarAudioPlayerGraph } from './audio-player-types.js';

/** Private and protected members of WarAudioPlayer used by the split modules. */
export interface AudioPlayerInternals {
  order: number[];
  fired: Set<number>;
  firedMs: Set<number>;
  listened: Set<number>;
  lastTime: number;
  objectUrl: string;
  graph: WarAudioPlayerGraph | undefined;
  channel: BroadcastChannel | undefined;
  disposeStream: (() => void) | undefined;
  loaded: string;
  chapterIndex: number;
  cueIndex: number;
  listenAt: number;
  wasPlayingBeforeScrub: boolean;
  scrubbing: boolean;
  frame: number;
  sourceIndex: number;
  lastLoadedTrack: number;
  crossfading: boolean;
  savedAt: number;
  io: IntersectionObserver | undefined;
  adResume: number;
  statusText: string;
  autoplayBlockedState: boolean;
  wanted: boolean;
  loadedLang: string;
  tf(seconds: number): string;
  nf(value: number): string;
  say(message: string): void;
  lastLayout: string;
  willUpdate(changed: PropertyValues): void;
  firstUpdated(changed: PropertyValues): void;
  updated(changed: PropertyValues): void;
  resolveSrc(): Promise<string>;
  ensureLoaded(): Promise<void>;
  onMedia(type: string, event: Event): void;
  onTime(): void;
  onEnded(): void;
  onError(): void;
  reload(): Promise<void>;
  pauseOthers(): void;
  joinGroup(): void;
  syncId: string;
  key(): string;
  save(): void;
  restore(timeToo?: boolean): void;
  flushListen(): void;
  postSync(message: { type: string; id: string; at: number }): void;
  lastPlayAt: number;
  onSync: (d: { type?: string; id?: string; at?: number; }) => void;
  openChannel(): void;
  makeContext(): AudioContext | undefined;
  releaseGraph(): void;
  applyEq(): void;
  startFrames(): void;
  stopFrames(): void;
  analyse(): void;
  maybePeaks(): void;
  cachedFromStorage(): number[] | undefined;
  readMetadata(url: string): Promise<void>;
  syncChapter(): void;
  fetchCues(src: string): Promise<void>;
  syncUrl(): void;
  mediaSession(): void;
  syncTrack(): void;
  nextIndex(): number;
  advance(play: boolean): void;
  fractionAt(event: PointerEvent): number;
  onScrubDown: (event: PointerEvent) => void;
  onScrubMove: (event: PointerEvent) => void;
  onScrubUp: (event: PointerEvent) => void;
  preview(f: number): void;
  onScrubKey: (event: KeyboardEvent) => void;
  onKey: (event: KeyboardEvent) => void;
  onDrop: (event: DragEvent) => void;
  btn(part: string, label: string, onClick: () => void, body: TemplateResult | string, pressed?: boolean, extra?: string): TemplateResult;
  bdi(text: string): TemplateResult | string;
  renderTimeline(): TemplateResult;
  renderTime(): TemplateResult | typeof nothing;
  renderControls(): TemplateResult;
  renderMeta(): TemplateResult | typeof nothing;
  renderPanels(): TemplateResult;
  render(): TemplateResult;
  feature<T>(name: string): T | undefined;
  renderFeature(name: string, ...args: unknown[]): unknown;
  emit<T>(name: string, detail?: T, options?: CustomEventInit<T>): boolean;
  performUpdate(): void;
  readonly direction: 'ltr' | 'rtl';
  readonly disposables: Set<() => void>;
  send(name: string, detail: unknown, cancelable?: boolean): boolean;
  speak(message: string, level?: 'minimal' | 'normal' | 'verbose'): void;
  later(key: string, run: () => void, ms: number): void;
  cancelLater(key: string): void;
  fail(error: unknown): void;
}

/** WarAudioPlayer as the split modules see it: public members plus AudioPlayerInternals. */
export type AudioPlayerHost = Pick<WarAudioPlayer, keyof WarAudioPlayer> & AudioPlayerInternals;

/** Gives the split modules typed access to the element's private members. */
export function getAudioPlayerHost(element: WarAudioPlayer): AudioPlayerHost {
  return element as unknown as AudioPlayerHost;
}
