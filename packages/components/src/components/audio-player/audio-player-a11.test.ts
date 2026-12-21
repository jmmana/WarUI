import { afterEach, describe, expect, it } from 'vitest';
import './war-audio-player.js';
import {
  createAudioPlayerBench,
  audioPlayerSettle,
  audioPlayerQuery,
  audioPlayerQueryAll,
  audioPlayerFakeContext,
  audioPlayerModel,
  audioPlayerDriver,
} from './audio-player-testkit.js';

afterEach(() => {
  document.body.replaceChildren();
  localStorage.clear();
});

describe('A11 features', () => {
  it('AUDI-A11-F01 Zero idle CPU and battery use', async () => {
    const bench = await createAudioPlayerBench({ visualizer: 'spectrum', audioContextFactory: () => audioPlayerFakeContext() });
    const { s } = bench;
    const u = () => audioPlayerSettle(s);
    expect(s.frameRunning).toBe(false);
    await s.play();
    expect(s.frameRunning).toBe(true);
    s.setVisible(false);
    expect(s.frameRunning).toBe(false);
    s.setVisible(true);
    expect(s.frameRunning).toBe(true);
    Object.defineProperty(document, 'hidden', { value: true, configurable: true });
    document.dispatchEvent(new Event('visibilitychange'));
    expect(s.frameRunning).toBe(false);
    Reflect.deleteProperty(document, 'hidden');
    document.dispatchEvent(new Event('visibilitychange'));
    expect(s.frameRunning).toBe(true);
    s.pause();
    await u();
    expect(s.frameRunning).toBe(false);
  });

  it('AUDI-A11-F02 Logarithmic cue lookup for long transcripts', async () => {
    await createAudioPlayerBench({});
    const model = audioPlayerModel;
    let reads = 0;
    const cues = Array.from({ length: 100000 }, (_, i) => ({
      get start() {
        reads++;
        return i;
      },
      end: i + 1,
    }));
    expect(model.audioPlayerFindCue(cues, 54321.5)).toBe(54321);
    expect(reads).toBeLessThan(60);
    expect(model.audioPlayerFindCue(cues, 200000)).toBe(-1);
  });

  it('AUDI-A11-F03 Shared resize observation', async () => {
    await createAudioPlayerBench({});
    const make = createAudioPlayerBench;
    const extra = [await make({}), await make({})];
    const stats = (customElements.get('war-audio-player') as unknown as { getSharedObserverStats: () => { observers: number; targets: number } }).getSharedObserverStats();
    expect(stats.observers).toBeLessThanOrEqual(1);
    expect(stats.targets).toBe(stats.observers ? 3 : 0);
    extra[0]!.s.remove();
    extra[1]!.s.remove();
  });

  it('AUDI-A11-F04 Deterministic lifecycle cleanup', async () => {
    const bench = await createAudioPlayerBench({ visualizer: 'spectrum', audioContextFactory: () => audioPlayerFakeContext() });
    const { s } = bench;
    const u = () => audioPlayerSettle(s);
    const original = URL.revokeObjectURL.bind(URL);
    let revoked = 0;
    URL.revokeObjectURL = () => {
      revoked++;
    };
    s.file = new Blob(['x']);
    await u();
    await u();
    await s.play();
    await new Promise((done) => setTimeout(done, 40));
    s.setSleepTimer(5);
    expect(s.frameRunning).toBe(true);
    expect(s.pendingTimers).toBeGreaterThan(0);
    const users = (customElements.get('war-audio-player') as unknown as { sharedContextUsers: () => number }).sharedContextUsers();
    expect(users).toBe(1);
    s.remove();
    expect(s.frameRunning).toBe(false);
    expect(s.pendingTimers).toBe(0);
    expect(revoked).toBeGreaterThan(0);
    expect((customElements.get('war-audio-player') as unknown as { sharedContextUsers: () => number }).sharedContextUsers()).toBe(0);
    URL.revokeObjectURL = original;
  });

  it('AUDI-A11-F05 Shared AudioContext', async () => {
    const bench = await createAudioPlayerBench({ audioContextFactory: undefined });
    const { s } = bench;
    const make = createAudioPlayerBench;
    let created = 0;
    const factory = () => {
      created++;
      return audioPlayerFakeContext();
    };
    const second = await make({});
    s.audioContextFactory = factory;
    second.s.audioContextFactory = factory;
    s.getAudioGraph();
    second.s.getAudioGraph();
    expect(created).toBe(1);
    const Player = customElements.get('war-audio-player') as unknown as { sharedContextUsers: () => number };
    expect(Player.sharedContextUsers()).toBe(2);
    s.remove();
    second.s.remove();
    expect(Player.sharedContextUsers()).toBe(0);
  });

  it('AUDI-A11-F06 Fault-tolerant errors with exponential backoff', async () => {
    const bench = await createAudioPlayerBench({ autoRetryCount: 2 });
    const { s, F, log } = bench;
    const u = () => audioPlayerSettle(s);
    const q = (sel: string) => audioPlayerQuery(s, sel);
    const click = async (sel: string) => {
      q(sel).click();
      await u();
    };
    const Player = customElements.get('war-audio-player') as unknown as { retryDelay: (n: number) => number };
    expect([0, 1, 2].map((n) => Player.retryDelay(n))).toEqual([500, 1000, 2000]);
    F.fail(2);
    await new Promise((done) => setTimeout(done, 10));
    F.fail(2);
    await new Promise((done) => setTimeout(done, 10));
    expect(s.retries).toBe(2);
    expect(s.error).toBe('');
    F.fail(2, 'Gave up');
    await u();
    expect(s.error).toBe('Gave up');
    expect(log.n('war-error')).toBe(1);
    await click('.error button');
    expect(s.error).toBe('');
  });

  it('AUDI-A11-F07 Deterministic test hooks', async () => {
    const bench = await createAudioPlayerBench({ variant: 'card' });
    const { s, F } = bench;
    const u = () => audioPlayerSettle(s);
    expect(s.getAttribute('data-war-state')).toBe('idle');
    expect(s.getAttribute('data-war-variant')).toBe('card');
    expect(s.getAttribute('data-war-muted')).toBe('false');
    await s.play();
    await u();
    expect(s.getAttribute('data-war-state')).toBe('playing');
    s.pause();
    F.tick(5);
    await u();
    expect(s.getAttribute('data-war-state')).toBe('paused');
    s.toggleMute();
    await u();
    expect(s.getAttribute('data-war-muted')).toBe('true');
    F.end();
    await u();
    expect(s.getAttribute('data-war-state')).toBe('ended');
  });

  it('AUDI-A11-F08 Test driver and synthetic media', async () => {
    const bench = await createAudioPlayerBench({});
    const { s, F, log } = bench;
    const u = () => audioPlayerSettle(s);
    const driver = (): ReturnType<typeof audioPlayerDriver> => audioPlayerDriver(s, F);
    const d = driver();
    d.advance(10);
    expect(s.currentTime).toBe(10);
    d.stall();
    await u();
    expect(s.buffering).toBe(true);
    d.recover();
    await u();
    expect(s.buffering).toBe(false);
    await d.press('.play-button');
    expect(s.playing).toBe(true);
    d.fail(2);
    await u();
    d.finish();
    await u();
    expect(log.n('war-ended')).toBe(1);
  });

  it('AUDI-A11-F09 Warning before leaving a live recording', async () => {
    const bench = await createAudioPlayerBench({ warnOnUnloadWhileLive: true });
    const { s } = bench;
    const u = () => audioPlayerSettle(s);
    const leave = () => {
      const event = new Event('beforeunload', { cancelable: true });
      window.dispatchEvent(event);
      return event.defaultPrevented;
    };
    expect(leave()).toBe(false);
    s.srcObject = { id: 'mic' } as unknown as MediaStream;
    await u();
    await s.play();
    expect(leave()).toBe(true);
    s.warnOnUnloadWhileLive = false;
    expect(leave()).toBe(false);
  });

  it('AUDI-A11-F10 Strict CSP compliance', async () => {
    const bench = await createAudioPlayerBench({ artwork: 'c.jpg', showSkipButtons: true, showTranscript: true, cues: [{ start: 0, end: 5, text: 'Hi' }] });
    const { s } = bench;
    const root = s.shadowRoot!;
    expect([...root.querySelectorAll('[style]')].every((e) => e.classList.contains('root'))).toBe(true);
    expect(root.querySelector('script')).toBeNull();
    expect(root.innerHTML).not.toMatch(/\son[a-z]+=/);
    expect(root.innerHTML).not.toContain('javascript:');
  });

  it('AUDI-A11-F11 Cross-tab playback sync', async () => {
    const bench = await createAudioPlayerBench({ crossTabSync: true, exclusivePlayback: false, syncChannel: 'test-audio-sync' });
    const { s } = bench;
    const make = createAudioPlayerBench;
    const other = await make({ crossTabSync: true, exclusivePlayback: false, syncChannel: 'test-audio-sync' });
    await s.play();
    await other.s.play();
    await new Promise((done) => setTimeout(done, 30));
    expect(s.playing).toBe(false);
    expect(other.s.playing).toBe(true);
  });

  it('AUDI-A11-F12 Developer inspector warnings', async () => {
    const bench = await createAudioPlayerBench({ devInspector: true, src: 'https://cdn.example/x.mp3', visualizer: 'spectrum' });
    const { s } = bench;
    const u = () => audioPlayerSettle(s);
    const q = (sel: string) => audioPlayerQuery(s, sel);
    const qa = (sel: string) => audioPlayerQueryAll(s, sel);
    expect(s.inspect().some((m) => m.includes('Cross-origin'))).toBe(true);
    await u();
    expect(qa('.inspector li').length).toBeGreaterThan(0);
    s.crossOrigin = 'anonymous';
    await u();
    expect(s.inspect().some((m) => m.includes('Cross-origin'))).toBe(false);
    s.devInspector = false;
    await u();
    expect(q('.inspector')).toBeNull();
  });
});
