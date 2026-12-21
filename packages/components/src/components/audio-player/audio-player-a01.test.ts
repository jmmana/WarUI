import { afterEach, describe, expect, it } from 'vitest';
import './war-audio-player.js';
import {
  createAudioPlayerBench,
  audioPlayerSettle,
  audioPlayerQuery,
} from './audio-player-testkit.js';

afterEach(() => {
  document.body.replaceChildren();
  localStorage.clear();
});

describe('A01 features', () => {
  it('AUDI-A01-F01 Play, pause and stop transport', async () => {
    const bench = await createAudioPlayerBench({});
    const { s, F, log } = bench;
    const u = () => audioPlayerSettle(s);
    const q = (sel: string) => audioPlayerQuery(s, sel);
    await s.play();
    await u();
    expect(s.playing).toBe(true);
    expect(log.n('war-play')).toBe(1);
    expect(q('.play-button').getAttribute('aria-label')).toBe('Pause');
    F.media.pause();
    await u();
    expect(s.playing).toBe(false);
    s.stop();
    await u();
    expect(F.time).toBe(0);
    expect(s.state).toBe('idle');
  });

  it('AUDI-A01-F02 Timeline scrubber with hover preview', async () => {
    const bench = await createAudioPlayerBench({ scrubMode: 'live' });
    const { s, F } = bench;
    const u = () => audioPlayerSettle(s);
    const q = (sel: string) => audioPlayerQuery(s, sel);
    s.seekFraction(0.5);
    await u();
    expect(F.time).toBe(50);
    expect(q('.track').getAttribute('aria-valuenow')).toBe('50');
    const track = q('.track');
    track.dispatchEvent(new PointerEvent('pointerdown', { clientX: 0, bubbles: true }));
    await u();
    expect(s.currentTime).toBe(0);
    s.seek(500);
    expect(s.currentTime).toBe(100);
  });

  it('AUDI-A01-F03 Buffered ranges and loading spinner', async () => {
    const bench = await createAudioPlayerBench({});
    const { s, F, log } = bench;
    const u = () => audioPlayerSettle(s);
    const q = (sel: string) => audioPlayerQuery(s, sel);
    F.buffer([[0, 40]]);
    await u();
    expect(s.buffered).toEqual([[0, 40]]);
    expect(q('.root').style.getPropertyValue('--_buffered')).toBe('40%');
    F.emit('waiting');
    await u();
    expect(q('.spinner')).toBeTruthy();
    expect(log.n('war-waiting')).toBe(1);
    F.emit('canplay');
    await u();
    expect(q('.spinner')).toBeNull();
  });

  it('AUDI-A01-F04 Skip backward and forward buttons', async () => {
    const bench = await createAudioPlayerBench({ showSkipButtons: true });
    const { s, F } = bench;
    const u = () => audioPlayerSettle(s);
    const q = (sel: string) => audioPlayerQuery(s, sel);
    const click = async (sel: string) => {
      q(sel).click();
      await u();
    };
    F.tick(50);
    await click('.skip-forward-button');
    expect(F.time).toBe(80);
    await click('.skip-back-button');
    expect(F.time).toBe(65);
    s.skipBackwardSeconds = 5;
    s.skipBackward();
    expect(F.time).toBe(60);
    s.skipBackward(1000);
    expect(F.time).toBe(0);
  });

  it('AUDI-A01-F05 Playback rate selector with pitch preservation', async () => {
    const bench = await createAudioPlayerBench({ showSpeed: true });
    const { s, F, log } = bench;
    const u = () => audioPlayerSettle(s);
    const q = (sel: string) => audioPlayerQuery(s, sel);
    const select = q('.speed') as HTMLSelectElement;
    select.value = '1.5';
    select.dispatchEvent(new Event('change'));
    await u();
    expect(F.media.playbackRate).toBe(1.5);
    expect(F.media.preservesPitch).toBe(true);
    s.preservesPitch = false;
    await u();
    expect(F.media.preservesPitch).toBe(false);
    s.setPlaybackRate(10);
    expect(s.playbackRate).toBe(4);
    expect(log.n('war-ratechange')).toBeGreaterThan(0);
  });

  it('AUDI-A01-F06 Volume slider, mute and perceptual gain', async () => {
    const bench = await createAudioPlayerBench({});
    const { s, F } = bench;
    const u = () => audioPlayerSettle(s);
    const q = (sel: string) => audioPlayerQuery(s, sel);
    const click = async (sel: string) => {
      q(sel).click();
      await u();
    };
    s.setVolume(0.5);
    expect(F.media.volume).toBe(0.25);
    s.volumeCurve = 'linear';
    await u();
    expect(F.media.volume).toBe(0.5);
    await click('.mute-button');
    expect(s.muted).toBe(true);
    expect(F.media.muted).toBe(true);
    expect(q('.mute-button').getAttribute('aria-pressed')).toBe('true');
    s.setVolume(0.8);
    expect(s.muted).toBe(false);
  });

  it('AUDI-A01-F07 Elapsed, remaining and total time display', async () => {
    const bench = await createAudioPlayerBench({});
    const { s, F } = bench;
    const u = () => audioPlayerSettle(s);
    const q = (sel: string) => audioPlayerQuery(s, sel);
    F.tick(65);
    await u();
    expect(q('.time').textContent).toContain('1:05 / 1:40');
    s.toggleTimeDisplayMode();
    await u();
    expect(q('.time').textContent).toContain('-0:35');
    s.toggleTimeDisplayMode();
    await u();
    expect(q('.time').textContent?.trim()).toBe('-0:35');
  });

  it('AUDI-A01-F08 Loop modes and A-B segment loop', async () => {
    const bench = await createAudioPlayerBench({});
    const { s, F } = bench;
    const u = () => audioPlayerSettle(s);
    s.cycleLoop();
    expect(s.loop).toBe('one');
    await s.play();
    F.end();
    await u();
    expect(F.time).toBe(0);
    expect(F.plays).toBe(2);
    s.setLoopSegment(30, 20);
    F.tick(31);
    expect(F.time).toBe(20);
    s.clearLoopSegment();
    F.tick(31);
    expect(F.time).toBe(31);
  });

  it('AUDI-A01-F09 Autoplay policy handling with click-to-unmute', async () => {
    const bench = await createAudioPlayerBench({ autoplayPolicy: 'muted-fallback' });
    const { s, F, log } = bench;
    const u = () => audioPlayerSettle(s);
    const q = (sel: string) => audioPlayerQuery(s, sel);
    const click = async (sel: string) => {
      q(sel).click();
      await u();
    };
    F.deny('NotAllowedError');
    await s.play();
    await u();
    expect(log.n('war-autoplay-blocked')).toBe(1);
    expect(s.muted).toBe(true);
    expect(s.playing).toBe(true);
    await click('.unmute');
    expect(s.muted).toBe(false);
    s.pause();
    s.autoplayPolicy = 'strict';
    F.deny('NotAllowedError');
    await s.play();
    expect(s.playing).toBe(false);
  });

  it('AUDI-A01-F10 Preload strategies and lazy source loading', async () => {
    const bench = await createAudioPlayerBench({ lazyLoad: true, src: 'lazy.mp3', preload: 'none' });
    const { s, F } = bench;
    const u = () => audioPlayerSettle(s);
    await u();
    expect(F.media.src).toBe('');
    expect(F.media.preload).toBe('none');
    await s.play();
    expect(F.media.src).toBe('lazy.mp3');
    s.preload = 'auto';
    await u();
    expect(F.media.preload).toBe('auto');
  });

  it('AUDI-A01-F11 Auto-pause coordination across players', async () => {
    const bench = await createAudioPlayerBench({ playbackGroup: 'podcast' });
    const { s } = bench;
    const u = () => audioPlayerSettle(s);
    const make = createAudioPlayerBench;
    const second = await make({ src: 'b.mp3', playbackGroup: 'podcast' });
    const other = second.s;
    await s.play();
    await other.play();
    await u();
    expect(s.playing).toBe(false);
    expect(other.playing).toBe(true);
    s.exclusivePlayback = false;
    await s.play();
    expect(other.playing).toBe(true);
  });

  it('AUDI-A01-F12 Persistent position and settings resume', async () => {
    const bench = await createAudioPlayerBench({ storageKey: 'ep1' });
    const { s, F } = bench;
    const make = createAudioPlayerBench;
    F.tick(42);
    s.setVolume(0.4);
    s.setPlaybackRate(1.5);
    expect(JSON.parse(localStorage.getItem('war-audio:ep1') ?? '{}')).toMatchObject({ volume: 0.4, rate: 1.5 });
    s.remove();
    const again = await make({ storageKey: 'ep1' });
    expect(again.s.volume).toBe(0.4);
    expect(again.s.playbackRate).toBe(1.5);
    again.s.clearSavedState();
    expect(localStorage.getItem('war-audio:ep1')).toBeNull();
  });
});
