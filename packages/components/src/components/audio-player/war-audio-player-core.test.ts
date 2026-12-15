import { describe, expect, it } from 'vitest';
import type { WarAudioPlayer } from './war-audio-player.js';
import './war-audio-player.js';

describe('WarAudioPlayer core', () => {
  it('renders core player without loading optional features', async () => {
    const el: WarAudioPlayer = document.createElement('war-audio-player');
    el.trackTitle = 'Core Track';
    document.body.appendChild(el);
    await el.updateComplete;

    expect(el.shadowRoot?.querySelector('[part="base"]')).toBeTruthy();
    expect(el.shadowRoot?.querySelector('[part="play-button"]')).toBeTruthy();
    expect(el.shadowRoot?.querySelector('[part="scrubber"]')).toBeTruthy();
    const feat = (name: string) =>
      (el as unknown as { feature(n: string): unknown }).feature(name);
    expect(feat('transcript')).toBeUndefined();
    expect(feat('playlist')).toBeUndefined();
    expect(feat('visualizer')).toBeUndefined();
    expect(feat('panels')).toBeUndefined();

    el.remove();
  });
});
