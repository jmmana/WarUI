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
    expect(el.feature('transcript')).toBeUndefined();
    expect(el.feature('playlist')).toBeUndefined();
    expect(el.feature('visualizer')).toBeUndefined();
    expect(el.feature('panels')).toBeUndefined();

    el.remove();
  });
});
