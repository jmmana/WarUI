import { afterEach, describe, expect, it } from 'vitest';
import './war-audio-player.js';
import {
  createAudioPlayerBench,
  audioPlayerSettle,
  audioPlayerQuery,
  audioPlayerQueryAll,
  audioPlayerStubFetch,
  audioPlayerFakeContext,
} from './audio-player-testkit.js';

afterEach(() => {
  document.body.replaceChildren();
  localStorage.clear();
});

describe('A02 features', () => {
  it('AUDI-A02-F01 Interactive amplitude waveform scrubber', async () => {
    const bench = await createAudioPlayerBench({ peaks: [0.2, 0.8, 0.5, 1], visualizer: 'waveform' });
    const { s, F } = bench;
    const u = () => audioPlayerSettle(s);
    const q = (sel: string) => audioPlayerQuery(s, sel);
    const qa = (sel: string) => audioPlayerQueryAll(s, sel);
    expect(qa('.wave rect').length).toBe(4);
    F.tick(50);
    await u();
    expect(qa('.wave rect.played').length).toBe(2);
    s.visualizer = 'mirror-waveform';
    s.barWidth = 5;
    await u();
    expect(q('.wave').getAttribute('data-visualizer')).toBe('mirror-waveform');
    expect(q('.wave rect').getAttribute('width')).toBe('5');
  });

  it('AUDI-A02-F02 Automatic peak extraction with Web Audio', async () => {
    const bench = await createAudioPlayerBench({});
    const { s, log } = bench;
    const stubFetch = audioPlayerStubFetch;
    const restore = stubFetch({ 'a.mp3': new ArrayBuffer(8) });
    s.audioDecoder = () => Promise.resolve(new Float32Array([0, 0.5, -1, 0.25]));
    s.peakSamples = 2;
    const peaks = await s.generatePeaks();
    expect(peaks).toEqual([0.5, 1]);
    expect(s.getPeaks()).toEqual([0.5, 1]);
    expect(log.n('war-peaks-ready')).toBe(1);
    restore();
  });

  it('AUDI-A02-F03 Pre-computed peaks for instant waveforms', async () => {
    const bench = await createAudioPlayerBench({ peaks: [0.1, 0.9, 0.4] });
    const { s } = bench;
    const u = () => audioPlayerSettle(s);
    const qa = (sel: string) => audioPlayerQueryAll(s, sel);
    let fetched = 0;
    const g = globalThis as unknown as { fetch: unknown };
    const original = g.fetch;
    g.fetch = () => {
      fetched++;
      return Promise.reject(new Error('unexpected'));
    };
    s.autoGeneratePeaks = true;
    s.src = 'b.mp3';
    await u();
    expect(fetched).toBe(0);
    expect(s.getPeaks()).toEqual([0.1, 0.9, 0.4]);
    expect(qa('.wave rect').length).toBe(3);
    g.fetch = original;
  });

  it('AUDI-A02-F04 Real-time frequency spectrum', async () => {
    const bench = await createAudioPlayerBench({ visualizer: 'spectrum', audioContextFactory: () => audioPlayerFakeContext(0.5) });
    const { s } = bench;
    const u = () => audioPlayerSettle(s);
    const qa = (sel: string) => audioPlayerQueryAll(s, sel);
    await s.play();
    await new Promise((done) => setTimeout(done, 40));
    await u();
    expect(s.frameRunning).toBe(true);
    expect(qa('.wave rect').length).toBe(16);
    s.pause();
    await u();
    expect(s.frameRunning).toBe(false);
  });

  it('AUDI-A02-F05 Real-time oscilloscope', async () => {
    const bench = await createAudioPlayerBench({ visualizer: 'oscilloscope', strokeWidth: 3, audioContextFactory: () => audioPlayerFakeContext(0.75) });
    const { s } = bench;
    const u = () => audioPlayerSettle(s);
    const q = (sel: string) => audioPlayerQuery(s, sel);
    const qa = (sel: string) => audioPlayerQueryAll(s, sel);
    await s.play();
    await new Promise((done) => setTimeout(done, 40));
    await u();
    expect(q('.wave').getAttribute('data-visualizer')).toBe('oscilloscope');
    expect(s.strokeWidth).toBe(3);
    expect(qa('.wave rect').length).toBeGreaterThan(0);
  });

  it('AUDI-A02-F06 Live microphone and MediaStream visualization', async () => {
    const bench = await createAudioPlayerBench({ liveMode: true, visualizer: 'spectrum' });
    const { s, F } = bench;
    const u = () => audioPlayerSettle(s);
    const q = (sel: string) => audioPlayerQuery(s, sel);
    const stream = { id: 'mic' } as unknown as MediaStream;
    s.srcObject = stream;
    await u();
    expect(F.media.srcObject).toBe(stream);
    expect(s.liveMode).toBe(true);
    expect(q('.wave').getAttribute('data-visualizer')).toBe('spectrum');
  });

  it('AUDI-A02-F07 Stereo split waveform', async () => {
    const bench = await createAudioPlayerBench({ stereoChannels: true, peaks: { left: [0.1, 0.5], right: [0.9, 0.3, 0.2] } });
    const { s } = bench;
    const u = () => audioPlayerSettle(s);
    const q = (sel: string) => audioPlayerQuery(s, sel);
    const qa = (sel: string) => audioPlayerQueryAll(s, sel);
    expect(q('.wave').getAttribute('data-stereo')).toBe('true');
    expect(qa('.wave rect').length).toBe(5);
    s.stereoChannels = false;
    await u();
    expect(q('.wave').getAttribute('data-stereo')).toBe('false');
  });

  it('AUDI-A02-F08 Peak and RMS loudness meter', async () => {
    const bench = await createAudioPlayerBench({ showLevelMeter: true });
    const { s } = bench;
    const u = () => audioPlayerSettle(s);
    const q = (sel: string) => audioPlayerQuery(s, sel);
    s.setLevelSamples([0.5, -0.5]);
    await u();
    expect(q('.meter').textContent).toContain('-6.0 dBFS');
    expect(s.clipping).toBe(false);
    s.setLevelSamples([1, 0]);
    await u();
    expect(s.clipping).toBe(true);
    expect(q('.meter').classList.contains('clip')).toBe(true);
  });

  it('AUDI-A02-F09 Custom waveform colours', async () => {
    const bench = await createAudioPlayerBench({ peaks: [0.5, 0.5] });
    const { s, F } = bench;
    const u = () => audioPlayerSettle(s);
    const qa = (sel: string) => audioPlayerQueryAll(s, sel);
    const css = (customElements.get('war-audio-player') as unknown as { styles: { cssText?: string }[] }).styles
      .flat(3)
      .map((x) => x.cssText ?? '')
      .join('');
    for (const token of ['--war-audio-wave-unplayed', '--war-audio-wave-played', '--war-audio-wave-hover'])
      expect(css).toContain(token);
    F.tick(50);
    await u();
    expect(qa('.wave rect.played').length).toBe(1);
    expect(qa('.wave rect.unplayed').length).toBe(1);
  });

  it('AUDI-A02-F10 Timestamped annotation pins', async () => {
    const bench = await createAudioPlayerBench({ annotations: [{ id: 'n1', time: 30, label: 'Great line' }] });
    const { s, F, log } = bench;
    const u = () => audioPlayerSettle(s);
    const q = (sel: string) => audioPlayerQuery(s, sel);
    const pin = q('.pin');
    expect(pin.getAttribute('aria-label')).toBe('Great line');
    pin.click();
    await u();
    expect(F.time).toBe(30);
    expect(log.d('war-annotation-select').id).toBe('n1');
  });

  it('AUDI-A02-F11 Waveform zoom and pan', async () => {
    const bench = await createAudioPlayerBench({ peaks: Array.from({ length: 100 }, (_, i) => i / 100), zoomLevel: 4 });
    const { s, F } = bench;
    const u = () => audioPlayerSettle(s);
    expect(s.visiblePeaks.length).toBe(25);
    s.setZoom(20);
    expect(s.zoomLevel).toBe(8);
    expect(s.visiblePeaks.length).toBe(13);
    s.setZoom(4);
    F.tick(80);
    await u();
    expect(s.visiblePeaks[12]).toBeCloseTo(0.8, 5);
    s.autoScrollZoom = false;
    expect(s.visiblePeaks[0]).toBe(0);
  });

  it('AUDI-A02-F12 Reduced-motion static fallback', async () => {
    const bench = await createAudioPlayerBench({ visualizer: 'spectrum', motion: 'reduce', audioContextFactory: () => audioPlayerFakeContext() });
    const { s } = bench;
    const u = () => audioPlayerSettle(s);
    const qa = (sel: string) => audioPlayerQueryAll(s, sel);
    await s.play();
    await new Promise((done) => setTimeout(done, 40));
    await u();
    expect(s.hasAttribute('data-reduced')).toBe(true);
    expect(s.frameRunning).toBe(false);
    expect(qa('.wave rect').length).toBe(0);
    s.respectReducedMotion = false;
    await u();
    expect(s.hasAttribute('data-reduced')).toBe(false);
  });
});
