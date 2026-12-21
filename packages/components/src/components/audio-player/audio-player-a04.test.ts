import { afterEach, describe, expect, it } from 'vitest';
import './war-audio-player.js';
import {
  createAudioPlayerBench,
  audioPlayerSettle,
  audioPlayerQuery,
  audioPlayerQueryAll,
  audioPlayerFakeContext,
} from './audio-player-testkit.js';

afterEach(() => {
  document.body.replaceChildren();
  localStorage.clear();
});

describe('A04 features', () => {
  it('AUDI-A04-F01 Playlist with next and previous', async () => {
    const bench = await createAudioPlayerBench({ playlist: [{ src: '1.mp3', title: 'One' }, { src: '2.mp3', title: 'Two' }, { src: '3.mp3', title: 'Three' }] });
    const { s, F, log } = bench;
    const u = () => audioPlayerSettle(s);
    expect(s.trackTitle).toBe('One');
    s.nextTrack();
    await u();
    expect(s.activeTrackIndex).toBe(1);
    expect(F.media.src).toBe('2.mp3');
    expect(s.trackTitle).toBe('Two');
    expect(log.d('war-track-change').index).toBe(1);
    s.previousTrack();
    await u();
    expect(s.activeTrackIndex).toBe(0);
    s.selectTrack(2);
    await u();
    expect(s.trackTitle).toBe('Three');
    await s.play();
    F.end();
    await u();
    expect(s.activeTrackIndex).toBe(2);
  });

  it('AUDI-A04-F02 Shuffle with a non-repeating order', async () => {
    const bench = await createAudioPlayerBench({ playlist: Array.from({ length: 5 }, (_, i) => ({ src: `${i}.mp3`, title: `T${i}` })) });
    const { s, log } = bench;
    s.toggleShuffle();
    const order = s.shuffleOrder;
    expect([...order].sort()).toEqual([0, 1, 2, 3, 4]);
    expect(order[0]).toBe(0);
    const seen = [s.activeTrackIndex];
    for (let i = 0; i < 4; i++) {
      s.nextTrack();
      seen.push(s.activeTrackIndex);
    }
    expect(seen).toEqual(order);
    expect(log.d('war-shuffle-change').shuffle).toBe(true);
  });

  it('AUDI-A04-F03 Queue reordering by drag or keyboard', async () => {
    const bench = await createAudioPlayerBench({ reorderableQueue: true, playlist: [{ src: '1.mp3', title: 'One' }, { src: '2.mp3', title: 'Two' }, { src: '3.mp3', title: 'Three' }] });
    const { s, log } = bench;
    const u = () => audioPlayerSettle(s);
    const qa = (sel: string) => audioPlayerQueryAll(s, sel);
    s.moveTrack(0, 2);
    expect(s.queue.map((t) => t.title)).toEqual(['Two', 'Three', 'One']);
    expect(s.activeTrackIndex).toBe(2);
    await u();
    const second = qa('.queue li')[1]!;
    second.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', altKey: true, bubbles: true }));
    await u();
    expect(s.queue[0]!.title).toBe('Three');
    s.removeTrack(0);
    expect(s.queue.length).toBe(2);
    expect(log.n('war-queue-change')).toBe(3);
  });

  it('AUDI-A04-F04 Gapless playback and crossfade', async () => {
    const bench = await createAudioPlayerBench({ crossfadeDuration: 5, playlist: [{ src: '1.mp3', title: 'One' }, { src: '2.mp3', title: 'Two' }, { src: '3.mp3', title: 'Three' }] });
    const { s, F, log } = bench;
    const u = () => audioPlayerSettle(s);
    await s.play();
    F.tick(96);
    await u();
    await u();
    expect(log.n('war-crossfade-start')).toBe(1);
    expect(s.activeTrackIndex).toBe(1);
    expect(F.media.volume).toBe(1);
  });

  it('AUDI-A04-F05 HLS and live radio streams', async () => {
    const bench = await createAudioPlayerBench({ src: 'live.m3u8', isLive: true, liveEdgeTolerance: 5 });
    const { s, F, log } = bench;
    const u = () => audioPlayerSettle(s);
    const q = (sel: string) => audioPlayerQuery(s, sel);
    const seen: string[] = [];
    s.streamLoader = (src) => {
      seen.push(src);
      return () => void seen.push('disposed');
    };
    s.src = 'live2.m3u8';
    await u();
    await u();
    s.src = 'live3.m3u8';
    await u();
    await u();
    expect(seen).toEqual(['live2.m3u8', 'disposed', 'live3.m3u8']);
    F.tick(10);
    await u();
    expect(s.atLiveEdge).toBe(false);
    s.jumpToLive();
    await u();
    expect(s.atLiveEdge).toBe(true);
    expect(q('.time').textContent).toBe('LIVE');
    s.reportStreamQuality('720p');
    expect(log.d('war-stream-quality-change').quality).toBe('720p');
  });

  it('AUDI-A04-F06 Source fallback and codec negotiation', async () => {
    const bench = await createAudioPlayerBench({ src: '' });
    const { s, F, log } = bench;
    const u = () => audioPlayerSettle(s);
    F.accepts(['audio/ogg; codecs=opus', 'audio/mpeg']);
    s.sources = [{ src: 'a.opus', type: 'audio/ogg; codecs=opus' }, { src: 'a.mp3', type: 'audio/mpeg' }];
    await u();
    await u();
    expect(F.media.src).toBe('a.opus');
    expect(s.activeCodec).toBe('audio/ogg; codecs=opus');
    F.fail(4);
    await u();
    expect(F.media.src).toBe('a.mp3');
    expect(log.d('war-source-fallback').src).toBe('a.mp3');
    expect(s.activeCodec).toBe('audio/mpeg');
  });

  it('AUDI-A04-F07 Download button with filename', async () => {
    const bench = await createAudioPlayerBench({ showDownloadButton: true, trackTitle: 'Ep: 1/2' });
    const { s, log } = bench;
    const u = () => audioPlayerSettle(s);
    const q = (sel: string) => audioPlayerQuery(s, sel);
    const click = async (sel: string) => {
      q(sel).click();
      await u();
    };
    await click('.download-button');
    expect(log.d('war-download').filename).toBe('Ep- 1-2.mp3');
    s.downloadFilename = 'mine.mp3';
    s.download();
    expect(log.d('war-download').filename).toBe('mine.mp3');
  });

  it('AUDI-A04-F08 Sleep timer with gentle fade-out', async () => {
    const bench = await createAudioPlayerBench({ showSleepTimer: true });
    const { s, F, log } = bench;
    const u = () => audioPlayerSettle(s);
    await s.play();
    s.setSleepTimer(0.01);
    expect(s.sleepRemaining).toBeGreaterThan(0);
    await new Promise((done) => setTimeout(done, 60));
    await u();
    expect(s.playing).toBe(false);
    expect(log.n('war-sleep')).toBe(1);
    await s.play();
    s.setSleepTimer('end-of-track');
    expect(s.sleepRemaining).toBe(-1);
    F.end();
    await u();
    expect(log.n('war-sleep')).toBe(2);
    s.setSleepTimer(null);
    expect(s.sleepRemaining).toBe(0);
  });

  it('AUDI-A04-F09 Equalizer presets', async () => {
    const bench = await createAudioPlayerBench({ eqPreset: 'bass-boost', showEq: true, audioContextFactory: () => audioPlayerFakeContext() });
    const { s, log } = bench;
    const u = () => audioPlayerSettle(s);
    const graph = s.getAudioGraph()!;
    expect(graph.filters.map((f) => f.gain.value)).toEqual([6, 4, 0, 0, 0]);
    s.eqPreset = 'voice-boost';
    await u();
    expect(graph.filters[2]!.gain.value).toBe(4);
    s.eqBands = [1, 2, 3, 4, 5];
    s.eqPreset = 'custom';
    await u();
    expect(graph.filters[4]!.gain.value).toBe(5);
    expect(log.n('war-eq-change')).toBeGreaterThan(1);
  });

  it('AUDI-A04-F10 Track error recovery with retry', async () => {
    const bench = await createAudioPlayerBench({ autoRetryCount: 1 });
    const { s, F, log } = bench;
    const u = () => audioPlayerSettle(s);
    const q = (sel: string) => audioPlayerQuery(s, sel);
    const click = async (sel: string) => {
      q(sel).click();
      await u();
    };
    s.onRefreshSource = () => 'fresh.mp3';
    F.fail(2);
    await new Promise((done) => setTimeout(done, 20));
    await u();
    expect(s.src).toBe('fresh.mp3');
    expect(s.error).toBe('');
    F.fail(2, 'Network down');
    await u();
    expect(s.error).toBe('Network down');
    expect(q('.error').getAttribute('role')).toBe('alert');
    expect(log.n('war-error')).toBe(1);
    const before = F.loads;
    await click('.error button');
    await u();
    expect(s.error).toBe('');
    expect(F.loads).toBeGreaterThan(before);
  });

  it('AUDI-A04-F11 Clip range selection', async () => {
    const bench = await createAudioPlayerBench({ clipMode: true, minClipDuration: 2, maxClipDuration: 10 });
    const { s, F, log } = bench;
    const u = () => audioPlayerSettle(s);
    s.setClip(10, 20);
    expect(s.clipEnd).toBe(20);
    s.setClip(10, 30);
    expect(s.clipEnd).toBe(20);
    s.setClip(10, 10.5);
    expect(s.clipEnd).toBe(12);
    s.setClip(10, 20);
    expect(log.n('war-clip-change')).toBe(4);
    await s.play();
    F.tick(25);
    await u();
    expect(F.time).toBe(10);
    expect(s.playing).toBe(false);
  });

  it('AUDI-A04-F12 Queue search and favourites', async () => {
    const bench = await createAudioPlayerBench({ showTrackFavorites: true, searchablePlaylist: true, playlist: [{ src: '1.mp3', title: 'Canción uno' }, { src: '2.mp3', title: 'Two' }] });
    const { s, log } = bench;
    const u = () => audioPlayerSettle(s);
    const qa = (sel: string) => audioPlayerQueryAll(s, sel);
    s.toggleFavorite(1);
    expect(s.queue[1]!.favorite).toBe(true);
    expect(log.d('war-track-favorite').favorite).toBe(true);
    s.setQueueFilter('cancion');
    expect(s.filteredQueue.map((x) => x.index)).toEqual([0]);
    await u();
    expect(qa('.queue li').length).toBe(1);
    s.setQueueFilter('');
    await u();
    expect(qa('.fav')[1]!.getAttribute('aria-pressed')).toBe('true');
  });
});
