import { afterEach, describe, expect, it } from 'vitest';
import './war-audio-player.js';
import {
  createAudioPlayerBench,
  audioPlayerSettle,
  audioPlayerQuery,
  audioPlayerQueryAll,
  audioPlayerStubFetch,
} from './audio-player-testkit.js';

afterEach(() => {
  document.body.replaceChildren();
  localStorage.clear();
});

describe('A09 features', () => {
  it('AUDI-A09-F01 RTL mirroring with a left-to-right timeline', async () => {
    const bench = await createAudioPlayerBench({});
    const { s, F } = bench;
    const u = () => audioPlayerSettle(s);
    const q = (sel: string) => audioPlayerQuery(s, sel);
    s.setAttribute('dir', 'rtl');
    await u();
    expect(q('.root').getAttribute('dir')).toBe('rtl');
    const track = q('.track');
    track.getBoundingClientRect = () => ({ left: 0, width: 100 }) as DOMRect;
    const drag = async (x: number) => {
      track.dispatchEvent(new PointerEvent('pointerdown', { clientX: x, bubbles: true }));
      track.dispatchEvent(new PointerEvent('pointerup', { clientX: x, bubbles: true }));
      await u();
    };
    await drag(25);
    expect(F.time).toBe(25);
    s.mirrorTimeline = true;
    await u();
    await drag(25);
    expect(F.time).toBe(75);
    expect(s.hasAttribute('mirror-timeline')).toBe(true);
    s.setAttribute('dir', 'auto');
    s.locale = 'ar';
    await u();
    expect(q('.root').getAttribute('dir')).toBe('rtl');
  });

  it('AUDI-A09-F02 Built-in localized labels', async () => {
    const bench = await createAudioPlayerBench({});
    const { s } = bench;
    const u = () => audioPlayerSettle(s);
    const q = (sel: string) => audioPlayerQuery(s, sel);
    const label = () => q('.play-button').getAttribute('aria-label');
    expect(label()).toBe('Play');
    for (const [locale, text] of [['es', 'Reproducir'], ['fr', 'Lire'], ['ja', '再生'], ['ar', 'تشغيل'], ['xx', 'Play']] as const) {
      s.locale = locale;
      await u();
      expect(label()).toBe(text);
    }
    s.locale = 'es';
    s.messages = { play: 'Dale' };
    await u();
    expect(label()).toBe('Dale');
  });

  it('AUDI-A09-F03 Bidirectional text isolation', async () => {
    const bench = await createAudioPlayerBench({ trackTitle: 'مرحبا Episode 1', artist: 'Ada' });
    const { s } = bench;
    const u = () => audioPlayerSettle(s);
    const q = (sel: string) => audioPlayerQuery(s, sel);
    expect(q('.title bdi').textContent).toBe('مرحبا Episode 1');
    expect(q('.artist bdi').textContent).toBe('Ada');
    s.isolateBidi = false;
    await u();
    expect(q('.title bdi')).toBeNull();
    expect(q('.title').textContent).toBe('مرحبا Episode 1');
  });

  it('AUDI-A09-F04 Locale-aware timecode and speed', async () => {
    const bench = await createAudioPlayerBench({ showSpeed: true });
    const { s, F } = bench;
    const u = () => audioPlayerSettle(s);
    const q = (sel: string) => audioPlayerQuery(s, sel);
    const qa = (sel: string) => audioPlayerQueryAll(s, sel);
    F.tick(65);
    s.numberingSystem = 'arab';
    await u();
    expect(q('.time').textContent).toContain('١:٠٥');
    s.numberingSystem = '';
    s.locale = 'de';
    await u();
    expect(qa('.speed option').map((o) => o.textContent)).toContain('1,5x');
  });

  it('AUDI-A09-F05 Non-Latin numeral scripts', async () => {
    const bench = await createAudioPlayerBench({});
    const { s, F } = bench;
    const u = () => audioPlayerSettle(s);
    const q = (sel: string) => audioPlayerQuery(s, sel);
    F.tick(65);
    for (const [system, text] of [['arab', '١:٠٥'], ['deva', '१:०५'], ['thai', '๑:๐๕']] as const) {
      s.numberingSystem = system;
      await u();
      expect(q('.time').textContent).toContain(text);
    }
  });

  it('AUDI-A09-F06 Locale-aware release date', async () => {
    const bench = await createAudioPlayerBench({ publishedAt: '2026-12-01', timeZone: 'UTC', trackTitle: 'Ep' });
    const { s } = bench;
    const u = () => audioPlayerSettle(s);
    const q = (sel: string) => audioPlayerQuery(s, sel);
    expect(q('.artist time').textContent).toBe('Dec 1, 2026');
    s.locale = 'es';
    await u();
    expect(q('.artist time').textContent).toContain('dic');
    expect(q('.artist time').textContent).toContain('2026');
  });

  it('AUDI-A09-F07 Per-language transcript switching', async () => {
    const bench = await createAudioPlayerBench({ showTranscript: true, tracks: [{ srclang: 'en', src: 'en.vtt' }, { srclang: 'ar', src: 'ar.vtt' }] });
    const { s } = bench;
    const u = () => audioPlayerSettle(s);
    const q = (sel: string) => audioPlayerQuery(s, sel);
    const qa = (sel: string) => audioPlayerQueryAll(s, sel);
    const stubFetch = audioPlayerStubFetch;
    const restore = stubFetch({
      'en.vtt': 'WEBVTT\n\n00:00:00.000 --> 00:00:05.000\nHello',
      'ar.vtt': 'WEBVTT\n\n00:00:00.000 --> 00:00:05.000\nمرحبا',
    });
    await s.setCaptionTrack('en');
    await u();
    expect(q('.transcript').getAttribute('lang')).toBe('en');
    await s.setCaptionTrack('ar');
    await u();
    expect(q('.transcript').getAttribute('lang')).toBe('ar');
    expect(qa('.transcript li')[0]!.textContent).toContain('مرحبا');
    restore();
  });

  it('AUDI-A09-F08 Accent-insensitive normalized search', async () => {
    const bench = await createAudioPlayerBench({});
    const { s } = bench;
    s.cues = [{ start: 0, end: 5, text: 'Cafe\u0301 con leche' }];
    expect(s.searchTranscript('caf\u00e9')).toEqual([0]);
    expect(s.searchTranscript('CAFE')).toEqual([0]);
    s.accentInsensitiveSearch = false;
    expect(s.searchTranscript('caf\u00e9')).toEqual([0]);
    expect(s.searchTranscript('cafe')).toEqual([]);
    s.accentInsensitiveSearch = true;
    s.playlist = [{ src: '1.mp3', title: 'Canción' }, { src: '2.mp3', title: 'Two' }];
    s.setQueueFilter('cancion');
    expect(s.filteredQueue.map((x) => x.index)).toEqual([0]);
  });

  it('AUDI-A09-F09 Runtime language and direction changes', async () => {
    const bench = await createAudioPlayerBench({});
    const { s, F, log } = bench;
    const u = () => audioPlayerSettle(s);
    const q = (sel: string) => audioPlayerQuery(s, sel);
    await s.play();
    F.tick(20);
    await u();
    s.setAttribute('dir', 'rtl');
    s.locale = 'ar';
    await u();
    expect(s.playing).toBe(true);
    expect(F.time).toBe(20);
    expect(q('.root').getAttribute('dir')).toBe('rtl');
    expect(log.n('war-locale-change')).toBeGreaterThan(0);
    s.removeAttribute('dir');
    s.locale = 'en';
    await u();
    expect(q('.root').getAttribute('dir')).toBe('ltr');
    expect(s.playing).toBe(true);
  });

  it('AUDI-A09-F10 CJK and Arabic typography', async () => {
    await createAudioPlayerBench({});

    const css = (customElements.get('war-audio-player') as unknown as { styles: { cssText?: string }[] }).styles
      .flat(3)
      .map((x) => x.cssText ?? '')
      .join('');
    for (const lang of ['ar', 'he', 'ja', 'zh', 'ko']) expect(css).toContain(`:lang(${lang})`);
    expect(css).toContain('word-break: keep-all');
    expect(css).toContain('line-height: 1.8');
  });

  it('AUDI-A09-F11 Localized shortcut sheet', async () => {
    const bench = await createAudioPlayerBench({ showShortcutsHelp: true });
    const { s } = bench;
    const u = () => audioPlayerSettle(s);
    const q = (sel: string) => audioPlayerQuery(s, sel);
    const qa = (sel: string) => audioPlayerQueryAll(s, sel);
    expect(qa('.help dd')[0]!.textContent).toBe('Play or pause');
    s.locale = 'es';
    await u();
    expect(qa('.help dd')[0]!.textContent).toBe('Reproducir o pausar');
    expect(qa('.help dt')[0]!.textContent).toBe('Espacio');
    Object.defineProperty(navigator, 'platform', { value: 'MacIntel', configurable: true });
    s.requestUpdate();
    await u();
    expect(q('.mod').textContent).toBe('Cmd');
    Object.defineProperty(navigator, 'platform', { value: 'Win32', configurable: true });
    s.requestUpdate();
    await u();
    expect(q('.mod').textContent).toBe('Ctrl');
    Reflect.deleteProperty(navigator, 'platform');
  });

  it('AUDI-A09-F12 Localized metadata fallback and safe filenames', async () => {
    const bench = await createAudioPlayerBench({ showDownloadButton: true });
    const { s, log } = bench;
    const u = () => audioPlayerSettle(s);
    const q = (sel: string) => audioPlayerQuery(s, sel);
    s.trackTitle = '\u202Eevil/name';
    s.download();
    expect(log.d('war-download').filename).toBe('evil-name.mp3');
    s.trackTitle = 'مرحبا';
    s.download();
    expect(log.d('war-download').filename).toBe('مرحبا.mp3');
    s.trackTitle = '';
    s.locale = 'es';
    await u();
    expect(q('.title').textContent).toBe('Sin título');
    s.download();
    expect(log.d('war-download').filename).toBe('Sin título.mp3');
  });
});
