import { afterEach, describe, expect, it } from 'vitest';
import './war-audio-player.js';
import {
  createAudioPlayerBench,
  audioPlayerSettle,
  audioPlayerQuery,
  audioPlayerPress,
} from './audio-player-testkit.js';

afterEach(() => {
  document.body.replaceChildren();
  localStorage.clear();
});

describe('A07 features', () => {
  it('AUDI-A07-F01 Region landmark with an accessible name', async () => {
    const bench = await createAudioPlayerBench({ label: 'Podcast player' });
    const { s } = bench;
    const u = () => audioPlayerSettle(s);
    const q = (sel: string) => audioPlayerQuery(s, sel);
    expect(q('.root').getAttribute('role')).toBe('region');
    expect(q('.root').getAttribute('aria-label')).toBe('Podcast player');
    s.label = '';
    s.trackTitle = 'Episode 9';
    await u();
    expect(q('.root').getAttribute('aria-label')).toBe('Episode 9');
    s.ariaLabelledby = 'heading';
    await u();
    expect(q('.root').getAttribute('aria-labelledby')).toBe('heading');
    expect(q('.root').hasAttribute('aria-label')).toBe(false);
  });

  it('AUDI-A07-F02 Slider timeline with spoken value text', async () => {
    const bench = await createAudioPlayerBench({});
    const { s, F } = bench;
    const u = () => audioPlayerSettle(s);
    const q = (sel: string) => audioPlayerQuery(s, sel);
    F.tick(65);
    await u();
    const track = q('.track');
    expect(track.getAttribute('role')).toBe('slider');
    expect(track.getAttribute('aria-valuemin')).toBe('0');
    expect(track.getAttribute('aria-valuemax')).toBe('100');
    expect(track.getAttribute('aria-valuenow')).toBe('65');
    expect(track.getAttribute('aria-valuetext')).toContain('1 minute 5 seconds');
    expect(track.getAttribute('aria-valuetext')).toContain('1 minute 40 seconds');
  });

  it('AUDI-A07-F03 Complete keyboard shortcut map', async () => {
    const bench = await createAudioPlayerBench({});
    const { s, F } = bench;
    const press = (sel: string, key: string, init: KeyboardEventInit = {}) =>
      audioPlayerPress(s, sel, key, init);
    await press('', ' ');
    expect(s.playing).toBe(true);
    await press('', 'k');
    expect(s.playing).toBe(false);
    await press('', 'l');
    expect(F.time).toBe(30);
    await press('', 'j');
    expect(F.time).toBe(15);
    await press('', 'ArrowRight');
    expect(F.time).toBe(20);
    s.keyboardSeekStep = 10;
    await press('', 'ArrowLeft');
    expect(F.time).toBe(10);
    await press('', 'End');
    expect(F.time).toBe(100);
    await press('', 'Home');
    expect(F.time).toBe(0);
    await press('', 'ArrowDown');
    expect(s.volume).toBeCloseTo(0.9, 5);
    await press('', 'm');
    expect(s.muted).toBe(true);
    await press('.track', 'ArrowRight');
    expect(F.time).toBe(10);
  });

  it('AUDI-A07-F04 Polite status announcements', async () => {
    const bench = await createAudioPlayerBench({});
    const { s, log } = bench;
    const u = () => audioPlayerSettle(s);
    const q = (sel: string) => audioPlayerQuery(s, sel);
    expect(q('.sr-only').getAttribute('aria-live')).toBe('polite');
    await s.play();
    await u();
    expect(log.n('war-announce')).toBeGreaterThan(0);
    const before = log.n('war-announce');
    s.announceChanges = false;
    s.pause();
    await u();
    expect(log.n('war-announce')).toBe(before);
  });

  it('AUDI-A07-F05 Dynamic labels and pressed states', async () => {
    const bench = await createAudioPlayerBench({});
    const { s } = bench;
    const u = () => audioPlayerSettle(s);
    const q = (sel: string) => audioPlayerQuery(s, sel);
    const click = async (sel: string) => {
      q(sel).click();
      await u();
    };
    expect(q('.play-button').getAttribute('aria-label')).toBe('Play');
    expect(q('.play-button').getAttribute('aria-pressed')).toBe('false');
    await click('.play-button');
    expect(q('.play-button').getAttribute('aria-label')).toBe('Pause');
    expect(q('.play-button').getAttribute('aria-pressed')).toBe('true');
    s.messages = { pause: 'Detener un momento' };
    await u();
    expect(q('.play-button').getAttribute('aria-label')).toBe('Detener un momento');
    s.messages = null;
    s.locale = 'es';
    await u();
    expect(q('.mute-button').getAttribute('aria-label')).toBe('Silenciar');
  });

  it('AUDI-A07-F06 High-contrast focus outlines', async () => {
    await createAudioPlayerBench({});

    const css = (customElements.get('war-audio-player') as unknown as { styles: { cssText?: string }[] }).styles
      .flat(3)
      .map((x) => x.cssText ?? '')
      .join('');
    expect(css).toContain(':focus-visible');
    expect(css).toContain('outline: 3px solid var(--war-audio-focus-ring-color)');
    expect(css).toContain('--war-audio-focus-ring-offset');
  });

  it('AUDI-A07-F07 Windows High Contrast support', async () => {
    await createAudioPlayerBench({});

    const css = (customElements.get('war-audio-player') as unknown as { styles: { cssText?: string }[] }).styles
      .flat(3)
      .map((x) => x.cssText ?? '')
      .join('');
    expect(css).toContain('@media (forced-colors: active)');
    expect(css).toContain('forced-color-adjust: none');
  });

  it('AUDI-A07-F08 Reduced-motion compliance', async () => {
    const bench = await createAudioPlayerBench({ marqueeTitle: true, spinArtwork: true, artwork: 'c.jpg', trackTitle: 'T', motion: 'reduce' });
    const { s } = bench;
    const u = () => audioPlayerSettle(s);
    const q = (sel: string) => audioPlayerQuery(s, sel);
    expect(s.reduced).toBe(true);
    expect(s.hasAttribute('data-reduced')).toBe(true);
    await s.play();
    await u();
    expect(q('.title').classList.contains('marquee')).toBe(false);
    expect(q('img.art').classList.contains('spin')).toBe(false);
    s.motion = 'full';
    await u();
    expect(s.reduced).toBe(false);
    expect(q('.title').classList.contains('marquee')).toBe(true);
  });

  it('AUDI-A07-F09 Touch target sizes', async () => {
    await createAudioPlayerBench({});

    const css = (customElements.get('war-audio-player') as unknown as { styles: { cssText?: string }[] }).styles
      .flat(3)
      .map((x) => x.cssText ?? '')
      .join('');
    expect(css).toContain('--war-audio-control-size: 2.75rem');
    expect(css).toContain('min-block-size: var(--war-audio-control-size)');
    expect(css).toContain('--war-audio-controls-gap');
  });

  it('AUDI-A07-F10 Text zoom and narrow reflow', async () => {
    await createAudioPlayerBench({});

    const css = (customElements.get('war-audio-player') as unknown as { styles: { cssText?: string }[] }).styles
      .flat(3)
      .map((x) => x.cssText ?? '')
      .join('');
    expect(css).toContain('flex-wrap: wrap');
    expect(css).toContain('@media (max-width: 320px)');
    expect(css).not.toMatch(/font-size: \d+px/);
  });

  it('AUDI-A07-F11 Popover focus management', async () => {
    const bench = await createAudioPlayerBench({ showChapterList: true, chapters: [{ title: 'One', startTime: 0 }] });
    const { s } = bench;
    const u = () => audioPlayerSettle(s);
    const q = (sel: string) => audioPlayerQuery(s, sel);
    const click = async (sel: string) => {
      q(sel).click();
      await u();
    };
    const press = (sel: string, key: string, init: KeyboardEventInit = {}) =>
      audioPlayerPress(s, sel, key, init);
    let focused = 0;
    q('.chapters-button').focus = () => {
      focused++;
    };
    await click('.chapters-button');
    expect(q('.menu')).toBeTruthy();
    await press('', 'Escape');
    expect(q('.menu')).toBeNull();
    expect(focused).toBe(1);
  });

  it('AUDI-A07-F12 Audio description and transcript alternatives', async () => {
    const bench = await createAudioPlayerBench({ audioDescriptionSrc: 'ad.mp3', showTranscript: true, showCaptions: true, cues: [{ start: 0, end: 5, text: 'Hello' }] });
    const { s, F } = bench;
    const u = () => audioPlayerSettle(s);
    const q = (sel: string) => audioPlayerQuery(s, sel);
    const click = async (sel: string) => {
      q(sel).click();
      await u();
    };
    expect(q('.ad-button').getAttribute('aria-pressed')).toBe('false');
    await click('.ad-button');
    expect(q('.ad-button').getAttribute('aria-pressed')).toBe('true');
    expect(s.audioDescriptionActive).toBe(true);
    expect(q('.transcript').getAttribute('role')).toBe('region');
    F.tick(1);
    await u();
    expect(q('.captions').textContent).toBe('Hello');
  });
});
