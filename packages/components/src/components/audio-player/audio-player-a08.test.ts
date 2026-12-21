import { afterEach, describe, expect, it } from 'vitest';
import './war-audio-player.js';
import {
  createAudioPlayerBench,
  audioPlayerSettle,
  audioPlayerQuery,
  audioPlayerQueryAll,
  audioPlayerModel,
} from './audio-player-testkit.js';

afterEach(() => {
  document.body.replaceChildren();
  localStorage.clear();
});

describe('A08 features', () => {
  it('AUDI-A08-F01 Semantic CSS custom properties', async () => {
    await createAudioPlayerBench({});

    const css = (customElements.get('war-audio-player') as unknown as { styles: { cssText?: string }[] }).styles
      .flat(3)
      .map((x) => x.cssText ?? '')
      .join('');
    for (const token of ['bg', 'fg', 'border-color', 'radius', 'accent', 'wave-unplayed', 'wave-played', 'track-height', 'control-size', 'play-size', 'controls-gap', 'focus-ring-color', 'ambient-opacity'])
      expect(css).toContain(`--war-audio-${token}:`);
  });

  it('AUDI-A08-F02 Automatic light and dark themes', async () => {
    const bench = await createAudioPlayerBench({ theme: 'dark' });
    const { s } = bench;
    const u = () => audioPlayerSettle(s);
    expect(s.resolvedTheme).toBe('dark');
    s.theme = 'light';
    await u();
    expect(s.resolvedTheme).toBe('light');
    s.theme = 'high-contrast';
    await u();
    expect(s.resolvedTheme).toBe('high-contrast');
  });

  it('AUDI-A08-F03 CSS shadow parts', async () => {
    const bench = await createAudioPlayerBench({ showSkipButtons: true, artwork: 'c.jpg' });
    const { s } = bench;
    const q = (sel: string) => audioPlayerQuery(s, sel);
    for (const part of ['base', 'play-button', 'stop-button', 'scrubber', 'waveform', 'artwork', 'controls', 'time', 'title', 'skip-back-button', 'mute-button', 'volume'])
      expect(q(`[part~="${part}"]`), part).toBeTruthy();
  });

  it('AUDI-A08-F04 Surface skins', async () => {
    const bench = await createAudioPlayerBench({});
    const { s } = bench;
    const u = () => audioPlayerSettle(s);
    const css = (customElements.get('war-audio-player') as unknown as { styles: { cssText?: string }[] }).styles
      .flat(3)
      .map((x) => x.cssText ?? '')
      .join('');
    for (const surface of ['elevated', 'outlined', 'glass', 'flat', 'transparent'] as const) {
      s.surface = surface;
      await u();
      expect(s.getAttribute('surface')).toBe(surface);
      expect(css).toContain(`:host([surface='${surface}'])`);
    }
  });

  it('AUDI-A08-F05 Density modes', async () => {
    const bench = await createAudioPlayerBench({});
    const { s } = bench;
    const u = () => audioPlayerSettle(s);
    const css = (customElements.get('war-audio-player') as unknown as { styles: { cssText?: string }[] }).styles
      .flat(3)
      .map((x) => x.cssText ?? '')
      .join('');
    for (const density of ['compact', 'comfortable', 'spacious'] as const) {
      s.density = density;
      await u();
      expect(s.getAttribute('density')).toBe(density);
    }
    expect(css).toContain(":host([density='compact']) .root");
    expect(css).toContain(":host([density='spacious']) .root");
  });

  it('AUDI-A08-F06 Play button styles', async () => {
    const bench = await createAudioPlayerBench({});
    const { s } = bench;
    const u = () => audioPlayerSettle(s);
    const css = (customElements.get('war-audio-player') as unknown as { styles: { cssText?: string }[] }).styles
      .flat(3)
      .map((x) => x.cssText ?? '')
      .join('');
    for (const style of ['solid-circle', 'solid-rounded', 'soft', 'ghost'] as const) {
      s.playButtonStyle = style;
      await u();
      expect(s.getAttribute('play-button-style')).toBe(style);
    }
    expect(css).toContain("play-button-style='soft'");
    expect(css).toContain('--war-audio-play-size');
  });

  it('AUDI-A08-F07 Scrubber thumb and track', async () => {
    const bench = await createAudioPlayerBench({});
    const { s } = bench;
    const u = () => audioPlayerSettle(s);
    const css = (customElements.get('war-audio-player') as unknown as { styles: { cssText?: string }[] }).styles
      .flat(3)
      .map((x) => x.cssText ?? '')
      .join('');
    for (const shape of ['circle', 'pill', 'bar', 'none'] as const) {
      s.thumbShape = shape;
      await u();
      expect(s.getAttribute('thumb-shape')).toBe(shape);
    }
    s.showThumbOnHover = true;
    await u();
    expect(s.hasAttribute('show-thumb-on-hover')).toBe(true);
    expect(css).toContain('--war-audio-track-height');
  });

  it('AUDI-A08-F08 Multi-brand palettes and contrast', async () => {
    await createAudioPlayerBench({});
    const model = audioPlayerModel;
    const css = (customElements.get('war-audio-player') as unknown as { styles: { cssText?: string }[] }).styles
      .flat(3)
      .map((x) => x.cssText ?? '')
      .join('');
    expect(css).toContain('--war-audio-accent: var(--_accent)');
    expect(css).toContain('--war-color-primary');
    expect(model.audioPlayerContrastRole(model.audioPlayerLuminance(0, 0, 0))).toBe('light');
    expect(model.audioPlayerContrastRole(model.audioPlayerLuminance(255, 255, 255))).toBe('dark');
  });

  it('AUDI-A08-F09 Custom icon slots', async () => {
    const bench = await createAudioPlayerBench({ showSkipButtons: true });
    const { s } = bench;
    const u = () => audioPlayerSettle(s);
    const q = (sel: string) => audioPlayerQuery(s, sel);
    expect(q('slot[name="play-icon"]')).toBeTruthy();
    expect(q('slot[name="volume-icon"]')).toBeTruthy();
    expect(q('slot[name="skip-back-icon"]')).toBeTruthy();
    expect(q('slot[name="skip-forward-icon"]')).toBeTruthy();
    await s.play();
    await u();
    expect(q('slot[name="pause-icon"]')).toBeTruthy();
    expect(q('slot[name="play-icon"]')).toBeNull();
  });

  it('AUDI-A08-F10 Shadow DOM style encapsulation', async () => {
    const bench = await createAudioPlayerBench({});
    const { s } = bench;
    const root = s.shadowRoot!;
    expect(root.adoptedStyleSheets.length > 0 || root.querySelector('style') !== null).toBe(true);
    expect(document.querySelector('.play-button')).toBeNull();
    expect([...root.querySelectorAll('[style]')].every((e) => e.classList.contains('root'))).toBe(true);
  });

  it('AUDI-A08-F11 Waveform bar geometry', async () => {
    const bench = await createAudioPlayerBench({ peaks: [0.5, 1], barWidth: 4, barGap: 2, barRadius: 3 });
    const { s } = bench;
    const u = () => audioPlayerSettle(s);
    const qa = (sel: string) => audioPlayerQueryAll(s, sel);
    const bars = qa('.wave rect');
    expect(bars[0]!.getAttribute('width')).toBe('4');
    expect(bars[0]!.getAttribute('rx')).toBe('3');
    expect(bars[1]!.getAttribute('x')).toBe('6');
    const centred = bars[0]!.getAttribute('y');
    s.barAlign = 'top';
    await u();
    expect(qa('.wave rect')[0]!.getAttribute('y')).toBe('0');
    s.barAlign = 'bottom';
    await u();
    expect(qa('.wave rect')[0]!.getAttribute('y')).not.toBe(centred);
  });

  it('AUDI-A08-F12 Print stylesheet', async () => {
    const bench = await createAudioPlayerBench({});
    const { s } = bench;
    const u = () => audioPlayerSettle(s);
    const css = (customElements.get('war-audio-player') as unknown as { styles: { cssText?: string }[] }).styles
      .flat(3)
      .map((x) => x.cssText ?? '')
      .join('');
    for (const mode of ['summary-card', 'hide', 'as-is'] as const) {
      s.printMode = mode;
      await u();
      expect(s.getAttribute('print-mode')).toBe(mode);
    }
    expect(css).toContain('@media print');
    expect(css).toContain("print-mode='hide'");
  });
});
