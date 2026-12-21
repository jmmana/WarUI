import { afterEach, describe, expect, it } from 'vitest';
import './war-audio-player.js';
import {
  createAudioPlayerBench,
  audioPlayerSettle,
  audioPlayerQuery,
  audioPlayerQueryAll,
  audioPlayerStubFetch,
  audioPlayerFakeContext,
  getAudioPlayerFake,
} from './audio-player-testkit.js';

afterEach(() => {
  document.body.replaceChildren();
  localStorage.clear();
});

describe('A06 features', () => {
  it('AUDI-A06-F01 Playback milestones and listen time', async () => {
    const bench = await createAudioPlayerBench({});
    const { s, F, log } = bench;
    const u = () => audioPlayerSettle(s);
    await s.play();
    F.tick(1);
    F.tick(2);
    F.tick(2.5);
    expect(s.getUniqueListenedSeconds()).toBe(2);
    F.tick(26);
    F.tick(80);
    const marks = log.all.filter((x) => x.name === 'war-milestone').map((x) => x.detail.percent);
    expect(marks).toEqual([25, 50, 75]);
    s.pause();
    await u();
    expect(log.d('war-listen-time').seconds).toBe(s.getUniqueListenedSeconds());
  });

  it('AUDI-A06-F02 Custom Web Audio graph hook', async () => {
    const bench = await createAudioPlayerBench({ audioContextFactory: () => audioPlayerFakeContext() });
    const { s } = bench;
    let ready = 0;
    s.onAudioGraphReady = (graph) => {
      ready++;
      expect(graph.filters).toHaveLength(5);
    };
    expect(s.getAudioContext()).toBeTruthy();
    expect(s.getAudioContext()).toBeTruthy();
    expect(ready).toBe(1);
    s.disconnectCustomGraph();
  });

  it('AUDI-A06-F03 CORS mode and authenticated audio', async () => {
    const bench = await createAudioPlayerBench({ crossOrigin: 'use-credentials' });
    const { s, F } = bench;
    const u = () => audioPlayerSettle(s);
    expect(F.media.crossOrigin).toBe('use-credentials');
    const seen: unknown[] = [];
    s.authHeaders = { Authorization: 'Bearer token' };
    s.fetchAudio = (src, headers) => {
      seen.push(src, headers);
      return Promise.resolve(new Blob(['x']));
    };
    s.src = 'private.mp3';
    await u();
    await u();
    expect(seen).toEqual(['private.mp3', { Authorization: 'Bearer token' }]);
    expect(F.media.src).not.toBe('');
  });

  it('AUDI-A06-F04 Audio output device selector', async () => {
    const bench = await createAudioPlayerBench({ showOutputDeviceSelector: true });
    const { s, F, log } = bench;
    const q = (sel: string) => audioPlayerQuery(s, sel);
    let chosen = '';
    (F.media as unknown as { setSinkId: (id: string) => Promise<void> }).setSinkId = (id) => {
      chosen = id;
      return Promise.resolve();
    };
    await s.setSinkId('headphones');
    expect(chosen).toBe('headphones');
    expect(log.d('war-output-device-change').sinkId).toBe('headphones');
    expect(q('.sink')).toBeTruthy();
  });

  it('AUDI-A06-F05 Embedded metadata extraction', async () => {
    const bench = await createAudioPlayerBench({});
    const { s, log } = bench;
    const u = () => audioPlayerSettle(s);
    const stubFetch = audioPlayerStubFetch;
    const frame = (id: string, text: string) => {
      const body = new TextEncoder().encode(`\u0000${text}`);
      const head = new Uint8Array(10);
      head.set(new TextEncoder().encode(id));
      head[7] = body.length;
      return [...head, ...body];
    };
    const frames = [...frame('TIT2', 'Song'), ...frame('TPE1', 'Band')];
    const tag = new Uint8Array([73, 68, 51, 3, 0, 0, 0, 0, 0, frames.length, ...frames]);
    const restore = stubFetch({ 'm.mp3': tag.buffer });
    s.extractMetadata = true;
    s.src = 'm.mp3';
    await u();
    await u();
    expect(s.trackTitle).toBe('Song');
    expect(s.artist).toBe('Band');
    expect(log.d('war-metadata-loaded').title).toBe('Song');
    restore();
  });

  it('AUDI-A06-F06 Local file drop and preview', async () => {
    const bench = await createAudioPlayerBench({ allowFileDrop: true });
    const { s, log } = bench;
    const u = () => audioPlayerSettle(s);
    const q = (sel: string) => audioPlayerQuery(s, sel);
    const file = new File(['abc'], 'song.mp3', { type: 'audio/mpeg' });
    const drop = new Event('drop', { bubbles: true, cancelable: true });
    Object.defineProperty(drop, 'dataTransfer', { value: { files: [file] } });
    q('.root').dispatchEvent(drop);
    await u();
    await u();
    expect(s.file).toBe(file);
    expect(log.d('war-file-drop').name).toBe('song.mp3');
    expect(s.trackTitle).toBe('song.mp3');
    s.allowFileDrop = false;
    s.file = null;
    const other = new Event('drop', { bubbles: true, cancelable: true });
    Object.defineProperty(other, 'dataTransfer', { value: { files: [file] } });
    q('.root').dispatchEvent(other);
    expect(s.file).toBeNull();
  });

  it('AUDI-A06-F07 Precision cue points', async () => {
    const bench = await createAudioPlayerBench({ cuePoints: [10, 20] });
    const { F, log } = bench;
    F.tick(9);
    F.tick(11);
    F.tick(12);
    expect(log.n('war-cue-point')).toBe(1);
    expect(log.d('war-cue-point').time).toBe(10);
    F.tick(25);
    expect(log.n('war-cue-point')).toBe(2);
    F.tick(1);
    F.tick(11);
    expect(log.n('war-cue-point')).toBe(3);
  });

  it('AUDI-A06-F08 Silence auto-skip', async () => {
    const bench = await createAudioPlayerBench({ skipSilence: true, silenceThresholdDb: -45 });
    const { s, F } = bench;
    s.reportLevel(-60, 0.5);
    expect(F.media.playbackRate).toBe(3);
    expect(s.silent).toBe(true);
    s.reportLevel(-10, 0.5);
    expect(F.media.playbackRate).toBe(1);
    expect(s.timeSaved).toBe(1);
    s.skipSilence = false;
    s.reportLevel(-60, 0.5);
    expect(F.media.playbackRate).toBe(1);
  });

  it('AUDI-A06-F09 Fade in and fade out', async () => {
    const bench = await createAudioPlayerBench({ fadeDuration: 1 });
    const { s, F } = bench;
    const u = () => audioPlayerSettle(s);
    const seen: number[] = [];
    F.media.addEventListener('volumechange', () => seen.push(F.media.volume));
    await s.play();
    expect(seen).toContain(0);
    expect(F.media.volume).toBe(1);
    s.pause();
    await u();
    expect(s.playing).toBe(false);
    expect(seen.at(-1)).toBe(1);
  });

  it('AUDI-A06-F10 Declarative audio element enhancement', async () => {
    await createAudioPlayerBench({});
    const fake = getAudioPlayerFake;
    const el = document.createElement('war-audio-player');
    fake(el);
    el.innerHTML = '<audio controls title="Light" src="data:audio/wav;base64,AAAA"></audio>';
    document.body.append(el);
    await el.updateComplete;
    expect(el.src).toBe('data:audio/wav;base64,AAAA');
    expect(el.trackTitle).toBe('Light');
    const light = el.querySelector('audio')!;
    expect(light.hasAttribute('controls')).toBe(false);
    expect(light.hasAttribute('hidden')).toBe(true);
  });

  it('AUDI-A06-F11 Peak cache persistence', async () => {
    const bench = await createAudioPlayerBench({});
    const { s } = bench;
    const make = createAudioPlayerBench;
    const stubFetch = audioPlayerStubFetch;
    const restore = stubFetch({ 'a.mp3': new ArrayBuffer(8) });
    s.audioDecoder = () => Promise.resolve(new Float32Array([0, 0.5, -1, 0.25]));
    s.peakSamples = 2;
    await s.generatePeaks();
    expect(localStorage.getItem('war-audio-peaks:a.mp3')).toBe('[0.5,1]');
    restore();
    const second = await make({ autoGeneratePeaks: true });
    expect(second.s.getPeaks()).toEqual([0.5, 1]);
    (customElements.get('war-audio-player') as unknown as { clearPeakCache: () => void }).clearPeakCache();
    expect(localStorage.getItem('war-audio-peaks:a.mp3')).toBeNull();
  });

  it('AUDI-A06-F12 Developer audio inspector', async () => {
    const bench = await createAudioPlayerBench({ devInspector: true, src: 'https://cdn.example/x.mp3', visualizer: 'spectrum' });
    const { s, F } = bench;
    const u = () => audioPlayerSettle(s);
    const qa = (sel: string) => audioPlayerQueryAll(s, sel);
    expect(s.inspect().some((m) => m.includes('Cross-origin'))).toBe(true);
    F.accepts([]);
    s.sources = [{ src: 'a.flac', type: 'audio/flac' }];
    await u();
    expect(s.inspect()).toContain('Codec not supported: audio/flac');
    expect(qa('.inspector li').length).toBe(s.inspect().length);
    s.src = '';
    s.sources = [];
    await u();
    expect(s.inspect()).toContain('No audio source');
  });
});
