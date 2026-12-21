import { afterEach, describe, expect, it } from 'vitest';
import './war-audio-player.js';
import {
  createAudioPlayerBench,
  audioPlayerSettle,
  audioPlayerQuery,
  audioPlayerQueryAll,
  audioPlayerPress,
  audioPlayerHeadless,
} from './audio-player-testkit.js';

afterEach(() => {
  document.body.replaceChildren();
  localStorage.clear();
});

describe('A05 features', () => {
  it('AUDI-A05-F01 Five layout variants', async () => {
    const bench = await createAudioPlayerBench({});
    const { s } = bench;
    const u = () => audioPlayerSettle(s);
    const q = (sel: string) => audioPlayerQuery(s, sel);
    for (const variant of ['standard', 'compact', 'card', 'minimal', 'floating'] as const) {
      s.variant = variant;
      await u();
      expect(s.getAttribute('variant')).toBe(variant);
      expect(q('.root').classList.contains(`v-${variant}`)).toBe(true);
      expect(q('.play-button')).toBeTruthy();
    }
  });

  it('AUDI-A05-F02 Floating mini-player with expand and dismiss', async () => {
    const bench = await createAudioPlayerBench({ variant: 'floating', expanded: false, dismissible: true });
    const { s, log } = bench;
    const u = () => audioPlayerSettle(s);
    const q = (sel: string) => audioPlayerQuery(s, sel);
    const click = async (sel: string) => {
      q(sel).click();
      await u();
    };
    expect(q('.timeline')).toBeNull();
    await click('.expand-button');
    expect(s.expanded).toBe(true);
    expect(log.d('war-expand-change').expanded).toBe(true);
    expect(q('.timeline')).toBeTruthy();
    await click('.dismiss-button');
    expect(log.n('war-dismiss')).toBe(1);
  });

  it('AUDI-A05-F03 Cover artwork with fallback and spin', async () => {
    const bench = await createAudioPlayerBench({ artwork: 'cover.jpg', artworkAlt: 'Cover', artworkShape: 'circle', spinArtwork: true, motion: 'full', trackTitle: 'Night' });
    const { s } = bench;
    const u = () => audioPlayerSettle(s);
    const q = (sel: string) => audioPlayerQuery(s, sel);
    const art = q('img.art');
    expect(art.getAttribute('alt')).toBe('Cover');
    expect(art.getAttribute('data-shape')).toBe('circle');
    expect(art.classList.contains('spin')).toBe(false);
    await s.play();
    await u();
    expect(q('img.art').classList.contains('spin')).toBe(true);
    s.artwork = '';
    await u();
    expect(q('.art.fallback').textContent?.trim()).toBe('N');
    s.motion = 'reduce';
    s.artwork = 'cover.jpg';
    await u();
    expect(q('img.art').classList.contains('spin')).toBe(false);
  });

  it('AUDI-A05-F04 Title, artist, badge and marquee', async () => {
    const bench = await createAudioPlayerBench({ trackTitle: 'A very long episode title', artist: 'Ada', badge: 'NEW', marqueeTitle: true, motion: 'full' });
    const { s } = bench;
    const u = () => audioPlayerSettle(s);
    const q = (sel: string) => audioPlayerQuery(s, sel);
    expect(q('.title bdi').textContent).toBe('A very long episode title');
    expect(q('.artist').textContent).toContain('Ada');
    expect(q('.badge').textContent).toBe('NEW');
    expect(q('.title').classList.contains('marquee')).toBe(true);
    s.motion = 'reduce';
    await u();
    expect(q('.title').classList.contains('marquee')).toBe(false);
  });

  it('AUDI-A05-F05 Container-query responsive layout', async () => {
    const bench = await createAudioPlayerBench({});
    const { s } = bench;
    const q = (sel: string) => audioPlayerQuery(s, sel);
    const css = (customElements.get('war-audio-player') as unknown as { styles: { cssText?: string }[] }).styles
      .flat(3)
      .map((x) => x.cssText ?? '')
      .join('');
    expect(css).toContain('container-type: inline-size');
    expect(css).toContain('@container (max-width: 360px)');
    expect(q('.volume')).toBeTruthy();
  });

  it('AUDI-A05-F06 Custom action slots', async () => {
    const bench = await createAudioPlayerBench({});
    const { s } = bench;
    const u = () => audioPlayerSettle(s);
    const q = (sel: string) => audioPlayerQuery(s, sel);
    const mark = document.createElement('span');
    mark.slot = 'actions-end';
    s.append(mark);
    await u();
    const slot = q('slot[name="actions-end"]') as HTMLSlotElement;
    expect(slot.assignedElements()).toEqual([mark]);
    expect(q('slot[name="actions-start"]')).toBeTruthy();
    expect(q('slot[name="metadata-extra"]')).toBeTruthy();
  });

  it('AUDI-A05-F07 Chat voice-note preset', async () => {
    const bench = await createAudioPlayerBench({ variant: 'compact', voiceNote: true, unplayed: true });
    const { s, log } = bench;
    const u = () => audioPlayerSettle(s);
    expect(s.hasAttribute('voice-note')).toBe(true);
    expect(s.hasAttribute('unplayed')).toBe(true);
    await s.play();
    await u();
    expect(log.n('war-first-play')).toBe(1);
    expect(s.hasAttribute('unplayed')).toBe(false);
    s.pause();
    await s.play();
    expect(log.n('war-first-play')).toBe(1);
  });

  it('AUDI-A05-F08 Ambient artwork backdrop', async () => {
    const bench = await createAudioPlayerBench({ ambientBackdrop: true, artwork: 'cover.jpg' });
    const { s } = bench;
    const u = () => audioPlayerSettle(s);
    const q = (sel: string) => audioPlayerQuery(s, sel);
    expect(q('.ambient').getAttribute('aria-hidden')).toBe('true');
    expect(q('.ambient').getAttribute('alt')).toBe('');
    s.ambientBackdrop = false;
    await u();
    expect(q('.ambient')).toBeNull();
  });

  it('AUDI-A05-F09 Keyboard shortcut help', async () => {
    const bench = await createAudioPlayerBench({});
    const { s } = bench;
    const q = (sel: string) => audioPlayerQuery(s, sel);
    const qa = (sel: string) => audioPlayerQueryAll(s, sel);
    const press = (sel: string, key: string, init: KeyboardEventInit = {}) =>
      audioPlayerPress(s, sel, key, init);
    await press('', '?');
    expect(q('.help')).toBeTruthy();
    expect(qa('.help dt').length).toBeGreaterThan(8);
    await press('', 'Escape');
    expect(q('.help')).toBeNull();
    s.enableHotkeys = false;
    await press('', '?');
    expect(q('.help')).toBeNull();
  });

  it('AUDI-A05-F10 Control visibility flags', async () => {
    const bench = await createAudioPlayerBench({});
    const { s } = bench;
    const u = () => audioPlayerSettle(s);
    const q = (sel: string) => audioPlayerQuery(s, sel);
    expect(q('.speed')).toBeNull();
    expect(q('.skip-back-button')).toBeNull();
    s.showSpeed = true;
    s.showSkipButtons = true;
    s.showDownloadButton = true;
    await u();
    expect(q('.speed')).toBeTruthy();
    expect(q('.skip-back-button')).toBeTruthy();
    expect(q('.download-button')).toBeTruthy();
    s.showVolume = false;
    s.showTime = false;
    s.showArtwork = false;
    await u();
    expect(q('.mute-button')).toBeNull();
    expect(q('.time')).toBeNull();
    expect(q('.art')).toBeNull();
  });

  it('AUDI-A05-F11 Skeleton loading state', async () => {
    const bench = await createAudioPlayerBench({ loading: true });
    const { s } = bench;
    const u = () => audioPlayerSettle(s);
    const q = (sel: string) => audioPlayerQuery(s, sel);
    expect(q('.skeleton').getAttribute('aria-busy')).toBe('true');
    expect(q('.play-button')).toBeNull();
    s.loading = false;
    await u();
    expect(q('.skeleton')).toBeNull();
    expect(q('.play-button')).toBeTruthy();
  });

  it('AUDI-A05-F12 Headless playback controller', async () => {
    const bench = await createAudioPlayerBench({});
    const { s, F } = bench;
    const u = () => audioPlayerSettle(s);
    const headless = audioPlayerHeadless;
    const c = headless({ media: F.media });
    expect(c.getPlayButtonProps()['aria-label']).toBe('Play');
    c.getPlayButtonProps().onClick();
    await u();
    expect(c.getState().playing).toBe(true);
    expect(c.getPlayButtonProps()['aria-pressed']).toBe(true);
    c.seek(40);
    expect(c.getScrubberProps()['aria-valuenow']).toBe(40);
    c.getMuteButtonProps().onClick();
    expect(c.getState().muted).toBe(true);
    c.destroy();
  });
});
