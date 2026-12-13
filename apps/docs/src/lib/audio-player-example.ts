import type { WarAudioPlayer } from '@warlockcode/warui';
import { defineKitExample } from './kit-example.js';
import {
  audioPlayerFake,
  audioPlayerDriver,
  audioPlayerWrapper,
  audioPlayerHeadless,
  audioPlayerModel,
  audioPlayerMake,
  audioPlayerFakeContext,
  audioPlayerStubFetch,
  audioPlayerStubMediaSession,
  audioPlayerLog,
  audioPlayerPress,
  audioPlayerQuery,
  audioPlayerQueryAll,
  audioPlayerSettle,
  audioPlayerSnapshot,
  type AudioPlayerFake,
  type AudioPlayerLog,
} from './audio-player-helpers.js';

export { audioPlayerFakeContext };

export interface AudioPlayerRun {
  s: WarAudioPlayer;
  F: AudioPlayerFake;
  log: AudioPlayerLog;
  u: () => Promise<void>;
  q: (selector: string) => HTMLElement;
  qa: (selector: string) => HTMLElement[];
  press: (selector: string, key: string, init?: KeyboardEventInit) => Promise<void>;
  click: (selector: string) => Promise<void>;
  make: typeof audioPlayerMake;
  wrapper: typeof audioPlayerWrapper;
  driver: () => ReturnType<typeof audioPlayerDriver>;
  fake: typeof audioPlayerFake;
  headless: typeof audioPlayerHeadless;
  model: typeof audioPlayerModel;
  stubFetch: typeof audioPlayerStubFetch;
  fakeContext: typeof audioPlayerFakeContext;
  stubSession: typeof audioPlayerStubMediaSession;
}

const base = defineKitExample<WarAudioPlayer>({
  tag: 'war-audio-player',
  react: 'WarAudioPlayer',
  events: [
    'war-play',
    'war-pause',
    'war-ended',
    'war-seek',
    'war-chapter-change',
    'war-cue-change',
    'war-track-change',
    'war-milestone',
    'war-error',
  ],
  prepare(player) {
    player.label = 'Player';
    player.src = 'a.mp3';
  },
  show: (player) => void player.play(),
  showLabel: 'Play',
});

/** A docs example that drives a player over a fake audio element. */
export function audioPlayerDemo(
  id: string,
  title: string,
  description: string,
  config: {
    props: Record<string, unknown>;
    run: (bench: AudioPlayerRun) => Promise<void>;
    code: string;
  },
) {
  return base(id, title, description, {
    setup: async (demo) => {
      const { s, log: write } = demo;
      const F = audioPlayerFake(s);
      const log = audioPlayerLog(s);
      Object.assign(s, { autoGeneratePeaks: false }, config.props);
      await s.updateComplete;
      F.meta(100);
      const u = () => audioPlayerSettle(s);
      const q = (selector: string) => audioPlayerQuery(s, selector);
      const bench: AudioPlayerRun = {
        s,
        F,
        log,
        u,
        q,
        qa: (selector) => audioPlayerQueryAll(s, selector),
        make: audioPlayerMake,
        wrapper: audioPlayerWrapper,
        driver: () => audioPlayerDriver(s, F),
        fake: audioPlayerFake,
        headless: audioPlayerHeadless,
        model: audioPlayerModel,
        stubFetch: audioPlayerStubFetch,
        fakeContext: audioPlayerFakeContext,
        stubSession: audioPlayerStubMediaSession,
        press: (selector, key, init) => audioPlayerPress(s, selector, key, init),
        click: async (selector) => {
          // The demo may have been torn down while an async run was still in flight.
          if (!s.isConnected) return;
          q(selector).click();
          await u();
        },
      };
      demo.button('Try it', async () => {
        await config.run(bench);
        write(JSON.stringify(audioPlayerSnapshot(s)));
      });
    },
    code: config.code,
  });
}
