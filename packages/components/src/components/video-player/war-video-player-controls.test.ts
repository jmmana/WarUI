import { describe, expect, it, vi } from 'vitest';
import {
  SOURCES,
  create,
  fakeClock,
  find,
  loadMediaStubs,
  press,
  send,
} from './video-player-testkit.js';

loadMediaStubs();

describe('war-video-player controls', () => {
  it('seeks, changes volume and mutes from the keyboard inside the player only', async () => {
    const player = await create({ volume: 0.5 });
    const video = fakeClock(player);
    const frame = find(player, '.frame')!;
    expect(press(frame, 'ArrowRight').defaultPrevented).toBe(true);
    expect(video.currentTime).toBe(5);
    press(frame, 'l');
    expect(video.currentTime).toBe(15);
    press(frame, '5');
    expect(video.currentTime).toBe(50);
    press(frame, 'ArrowUp');
    press(frame, 'm');
    await player.updateComplete;
    expect([player.volume, player.muted]).toEqual([0.6, true]);
    press(frame, '>');
    expect(player.playbackRate).toBe(1.25);
    press(document.body, 'ArrowRight');
    expect(video.currentTime).toBe(50);
    expect(
      press(find(player, '[part=speed]')!, 'ArrowDown').defaultPrevented,
    ).toBe(false);
  });

  it('ignores shortcuts when disabled', async () => {
    const player = await create({ disableShortcuts: true });
    expect(press(find(player, '.frame')!, ' ').defaultPrevented).toBe(false);
  });

  it('gives the seek bar a spoken value, buffered ranges and chapters', async () => {
    const player = await create({
      chapters: [
        { title: 'Start', startTime: 0 },
        { title: 'Middle', startTime: 50 },
      ],
    });
    const video = fakeClock(player);
    Object.defineProperty(video, 'buffered', {
      value: { length: 1, start: () => 0, end: () => 25 },
    });
    const handleChapter = vi.fn();
    player.addEventListener('war-chapter-change', handleChapter);
    player.seek(65);
    await send(player, 'timeupdate');
    const seek = find(player, '.seek')!;
    expect(seek.getAttribute('aria-valuetext')).toBe(
      '1 minute 5 seconds of 1 minute 40 seconds, Middle',
    );
    expect(find(player, '[part=buffered]')!.getAttribute('style')).toContain(
      'width:25%',
    );
    expect(find(player, '[part=chapter]')!.getAttribute('style')).toContain(
      'left:50%',
    );
    expect(find(player, '[part=time]')!.textContent!.trim()).toBe(
      '1:05 / 1:40',
    );
    expect(handleChapter).toHaveBeenCalled();
  });

  it('hides the controls while playing and brings them back', async () => {
    const player = await create();
    vi.useFakeTimers();
    await send(player, 'playing');
    vi.advanceTimersByTime(2600);
    await player.updateComplete;
    expect(find(player, '.frame')!.hasAttribute('data-idle')).toBe(true);
    press(find(player, '.frame')!, 'Shift');
    await player.updateComplete;
    expect(find(player, '.frame')!.hasAttribute('data-idle')).toBe(false);
    player.persistControls = true;
    await player.updateComplete;
    vi.advanceTimersByTime(5000);
    await player.updateComplete;
    expect(find(player, '.frame')!.hasAttribute('data-idle')).toBe(false);
  });

  it('renders no control bar with hide-controls', async () => {
    const player = await create({ hideControls: true });
    expect(find(player, '[part=controls]')).toBeNull();
  });

  it('turns captions off and on and says which', async () => {
    const player = await create({
      tracks: [
        { src: 'en.vtt', srclang: 'en', label: 'English', default: true },
        { src: 'es.vtt', srclang: 'es', label: 'Español' },
      ],
    });
    await player.updateComplete;
    expect(player.captionLanguage).toBe('en');
    expect(find(player, '[part=captions-menu]')).not.toBeNull();
    const handleChange = vi.fn();
    player.addEventListener('war-caption-change', handleChange);
    await player.toggleCaptions();
    expect(player.captionLanguage).toBe('');
    await player.toggleCaptions();
    expect(player.captionLanguage).toBe('en');
    expect(handleChange).toHaveBeenCalledTimes(2);
  });

  it('works inside another shadow root and lets its events out', async () => {
    const host = document.body.appendChild(document.createElement('div'));
    const root = host.attachShadow({ mode: 'open' });
    const player = document.createElement('war-video-player');
    player.sources = SOURCES;
    root.append(player);
    await player.updateComplete;
    const handleVolume = vi.fn();
    host.addEventListener('war-volumechange', handleVolume);
    fakeClock(player);
    press(find(player, '.frame')!, 'ArrowRight');
    expect(player.currentTime).toBe(5);
    await send(player, 'volumechange');
    expect(handleVolume).toHaveBeenCalled();
  });

  it('speaks Spanish inside lang="es"', async () => {
    const box = document.body.appendChild(document.createElement('div'));
    box.lang = 'es';
    const player = document.createElement('war-video-player');
    box.append(player);
    await player.updateComplete;
    expect(
      find(player, '[part=big-play-button]')!.getAttribute('aria-label'),
    ).toBe('Reproducir');
  });
});
