import { describe, expect, it, vi } from 'vitest';
import type { WarVideoAdapter } from './video-player-types.js';
import {
  SOURCES,
  create,
  fakeClock,
  find,
  loadMediaStubs,
  send,
  sources,
} from './video-player-testkit.js';
import type { WarVideoPlayer } from './war-video-player.js';

loadMediaStubs();

describe('war-video-player sources', () => {
  it('adds one source per candidate, in order, and prefers sources to src', async () => {
    const player = await create({ src: 'other.mp4' });
    expect(sources(player)).toEqual(['a.webm', 'a.mp4']);
    player.sources = [];
    await player.updateComplete;
    expect(sources(player)).toEqual(['other.mp4']);
  });

  it('asks for nothing before play with preload="none"', async () => {
    const player = await create({
      preload: 'none',
      tracks: [{ src: 'en.vtt', srclang: 'en', label: 'English' }],
    });
    expect(player.media!.querySelectorAll('source, track')).toHaveLength(0);
    expect(player.media!.hasAttribute('src')).toBe(false);
    expect(player.captionChoices).toEqual([
      { language: 'en', label: 'English' },
    ]);
    await player.play();
    await player.updateComplete;
    expect(sources(player)).toEqual(['a.webm', 'a.mp4']);
    expect(player.media!.querySelectorAll('track')).toHaveLength(1);
  });

  it('detaches the video when it leaves the page', async () => {
    const player = await create();
    const video = player.media!;
    player.remove();
    expect(video.querySelectorAll('source')).toHaveLength(0);
    expect(video.pause).toHaveBeenCalled();
  });

  it('keeps values set before the element is defined', async () => {
    const tag = 'war-video-player-late';
    const early = document.createElement(tag) as WarVideoPlayer;
    early.currentTime = 7;
    early.volume = 0.3;
    document.body.append(early);
    const { WarVideoPlayer: Player } = await import('./war-video-player.js');
    customElements.define(tag, class extends Player {});
    await early.updateComplete;
    expect(early.currentTime).toBe(7);
    expect(early.media!.volume).toBe(0.3);
  });
});

describe('war-video-player playback', () => {
  it('follows the media events with its own events and buttons', async () => {
    const player = await create();
    const seen: string[] = [];
    for (const name of ['war-play', 'war-playing', 'war-pause', 'war-ended'])
      player.addEventListener(name, () => seen.push(name));
    await send(player, 'playing');
    expect(player.playerState).toBe('playing');
    expect(find(player, '[part=big-play-button]')).toBeNull();
    expect(find(player, '[part=play-button]')!.getAttribute('aria-label')).toBe(
      'Pause',
    );
    await send(player, 'waiting');
    expect(find(player, '[part=spinner]')).not.toBeNull();
    await send(player, 'ended');
    expect(player.ended).toBe(true);
    expect(
      find(player, '[part=big-play-button]')!.getAttribute('aria-label'),
    ).toBe('Replay');
    expect(seen).toEqual(['war-playing', 'war-ended']);
  });

  it('retries a blocked autoplay muted and offers the sound back', async () => {
    const blocked = new DOMException('no', 'NotAllowedError');
    vi.mocked(HTMLMediaElement.prototype.play).mockRejectedValueOnce(blocked);
    const player = await create({ autoplay: true });
    await vi.waitFor(() => expect(player.muted).toBe(true));
    await send(player, 'playing');
    find<HTMLButtonElement>(player, '[part=unmute-button]')!.click();
    await player.updateComplete;
    expect(player.media!.muted).toBe(false);
  });

  it('says when autoplay is refused even muted', async () => {
    vi.mocked(HTMLMediaElement.prototype.play).mockRejectedValue(
      new DOMException('no', 'NotAllowedError'),
    );
    const handleBlocked = vi.fn();
    const player = document.createElement('war-video-player');
    player.addEventListener('war-autoplay-blocked', handleBlocked);
    Object.assign(player, { sources: SOURCES, autoplay: true });
    document.body.append(player);
    await vi.waitFor(() => expect(handleBlocked).toHaveBeenCalled());
    await player.updateComplete;
    expect(player.muted).toBe(false);
    expect(player.shadowRoot!.textContent).toContain('Autoplay was blocked');
  });

  it('does not autoplay with reduced motion', async () => {
    vi.spyOn(window, 'matchMedia').mockReturnValue({
      matches: true,
    } as MediaQueryList);
    await create({ autoplay: true });
    expect(HTMLMediaElement.prototype.play).not.toHaveBeenCalled();
  });

  it('stops at end-time, and repeats the clip with loop', async () => {
    const player = await create({ startTime: 10, endTime: 20 });
    const video = fakeClock(player);
    await send(player, 'loadedmetadata');
    expect(video.currentTime).toBe(10);
    player.seek(99);
    expect(video.currentTime).toBe(20);
    await send(player, 'timeupdate');
    expect(player.ended).toBe(true);
    player.loop = true;
    await send(player, 'timeupdate');
    expect(video.currentTime).toBe(10);
  });

  it('shows the error of the last source and loads again on Retry', async () => {
    const player = await create();
    const handleError = vi.fn();
    player.addEventListener('war-error', (event) =>
      handleError((event as CustomEvent).detail.kind),
    );
    const all = player.media!.querySelectorAll('source');
    all[0]!.dispatchEvent(new Event('error'));
    expect(handleError).not.toHaveBeenCalled();
    all[1]!.dispatchEvent(new Event('error'));
    await player.updateComplete;
    expect(handleError).toHaveBeenCalledWith('source');
    expect(find(player, '[role=alert]')!.textContent).toContain(
      'cannot be played',
    );
    find<HTMLButtonElement>(player, '[part=retry]')!.click();
    await player.updateComplete;
    expect(player.playerState).not.toBe('error');
    expect(sources(player)).toEqual(['a.webm', 'a.mp4']);
  });
});

describe('war-video-player adapter', () => {
  it('lets the adapter take its sources and detaches it on a new source', async () => {
    const detach = vi.fn();
    const adapter: WarVideoAdapter = {
      canPlay: (source) => source.src.endsWith('.m3u8'),
      attach: vi.fn(() => detach),
    };
    const player = await create({ adapter, sources: [], src: 'live.m3u8' });
    await vi.waitFor(() => expect(adapter.attach).toHaveBeenCalled());
    expect(sources(player)).toEqual([]);
    player.src = 'plain.mp4';
    await player.updateComplete;
    await vi.waitFor(() => expect(sources(player)).toEqual(['plain.mp4']));
    expect(detach).toHaveBeenCalledTimes(1);
  });

  it('shows the error when the adapter throws', async () => {
    const adapter: WarVideoAdapter = {
      canPlay: () => true,
      attach: () => Promise.reject(new Error('no')),
    };
    const player = await create({ adapter });
    await vi.waitFor(() => expect(player.playerState).toBe('error'));
  });
});
