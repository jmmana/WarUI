import type { WarAudioPlayer } from './war-audio-player.js';

export interface AudioPlayerFake {
  media: HTMLAudioElement;
  time: number;
  /** Sets the duration and announces the metadata. */
  meta(duration: number): void;
  /** Moves the playhead and announces it. */
  tick(time: number): void;
  end(): void;
  fail(code?: number, message?: string): void;
  buffer(ranges: [number, number][]): void;
  /** Makes the next play() reject with this error name. */
  deny(name: string): void;
  /** Sets which mime types canPlayType accepts. */
  accepts(types: string[]): void;
  emit(type: string): void;
  plays: number;
  loads: number;
}

type FakeMedia = Record<string, unknown> & HTMLAudioElement;

interface FakeState {
  paused: boolean;
  ended: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  muted: boolean;
  playbackRate: number;
  preservesPitch: boolean;
  ranges: [number, number][];
  deny: string;
  types: string[] | null;
  srcValue: string;
  srcObject: unknown;
}

type Define = (name: string, get: () => unknown, set?: (v: never) => void) => void;

/** Creates the initial state of the fake audio element. */
function createFakeState(): FakeState {
  return {
    paused: true,
    ended: false,
    currentTime: 0,
    duration: NaN,
    volume: 1,
    muted: false,
    playbackRate: 1,
    preservesPitch: true,
    ranges: [],
    deny: '',
    types: null,
    srcValue: '',
    srcObject: null,
  };
}

/** Defines the readable and writable properties of the fake audio element. */
function defineFakeProperties(def: Define, state: FakeState, emit: (type: string) => void): void {
  def('paused', () => state.paused);
  def('ended', () => state.ended);
  def('duration', () => state.duration);
  def('currentTime', () => state.currentTime, (v: number) => {
    state.currentTime = v;
    state.ended = false;
    emit('seeking');
    emit('seeked');
  });
  for (const key of ['volume', 'muted', 'playbackRate', 'preservesPitch'] as const)
    def(key, () => state[key], (v: never) => {
      state[key] = v;
      if (key === 'volume' || key === 'muted') emit('volumechange');
      if (key === 'playbackRate') emit('ratechange');
    });
  def('src', () => state.srcValue, (v: string) => {
    state.srcValue = v;
  });
  def('srcObject', () => state.srcObject, (v: unknown) => {
    state.srcObject = v;
  });
  def('buffered', () => ({
    length: state.ranges.length,
    start: (i: number) => state.ranges[i]![0],
    end: (i: number) => state.ranges[i]![1],
  }));
  def('seekable', () => ({
    length: 1,
    start: () => 0,
    end: () => (Number.isFinite(state.duration) ? state.duration : state.currentTime + 1),
  }));
}

/** Replaces play, pause, load and canPlayType on the fake audio element. */
function defineFakeMethods(media: FakeMedia, fake: AudioPlayerFake, state: FakeState, emit: (type: string) => void): void {
  media.play = () => {
    fake.plays++;
    if (state.deny) {
      const name = state.deny;
      state.deny = '';
      return Promise.reject(Object.assign(new Error(name), { name }));
    }
    state.paused = false;
    state.ended = false;
    emit('play');
    emit('playing');
    return Promise.resolve();
  };
  media.pause = () => {
    if (state.paused) return;
    state.paused = true;
    emit('pause');
  };
  media.load = () => {
    fake.loads++;
  };
  media.canPlayType = ((type: string) =>
    state.types === null || state.types.includes(type) ? 'probably' : '');
}

/** Adds the test controls (meta, tick, end, fail, buffer, deny, accepts, emit) to the fake. */
function defineFakeControls(fake: AudioPlayerFake, def: Define, state: FakeState, emit: (type: string) => void): void {
  Object.assign(fake, {
    meta(duration: number) {
      state.duration = duration;
      emit('durationchange');
      emit('loadedmetadata');
    },
    tick(time: number) {
      state.currentTime = time;
      emit('timeupdate');
    },
    end() {
      state.ended = true;
      state.paused = true;
      emit('ended');
    },
    fail(code = 4, message = 'Media failed') {
      def('error', () => ({ code, message }));
      emit('error');
    },
    buffer(ranges: [number, number][]) {
      state.ranges = ranges;
      emit('progress');
    },
    deny(name: string) {
      state.deny = name;
    },
    accepts(types: string[]) {
      state.types = types;
    },
    emit,
  });
}

/** Replaces the playback parts of the real audio element with a fake. */
export function audioPlayerFake(s: WarAudioPlayer): AudioPlayerFake {
  (s.constructor as unknown as { testMode: boolean }).testMode = true;
  const media = s.media as unknown as FakeMedia;
  const state = createFakeState();
  const fake = {
    media,
    plays: 0,
    loads: 0,
    get time() {
      return state.currentTime;
    },
  } as unknown as AudioPlayerFake;
  const emit = (type: string) => media.dispatchEvent(new Event(type));
  const def: Define = (name, get, set) =>
    Object.defineProperty(media, name, { configurable: true, get, set });
  defineFakeProperties(def, state, emit);
  defineFakeMethods(media, fake, state, emit);
  defineFakeControls(fake, def, state, emit);
  return fake;
}
