import { ashared } from './audio-player-shared.js';
import type { AudioPlayerHost } from './audio-player-host.js';

/** Handles the play and playing media events. */
export function handlePlaying(host: AudioPlayerHost, type: string, m: HTMLMediaElement): void {
  host.playing = true;
  host.buffering = false;
  if (type === 'play') {
    host.pauseOthers();
    if (host.unplayed) {
      host.unplayed = false;
      host.send('first-play', {});
    }
    host.send('play', { currentTime: m.currentTime });
    host.say(host.lbl('play'));
    host.startFrames();
    host.lastPlayAt = Date.now() * 1000 + (ashared.syncSeq++ % 1000);
    host.postSync({ type: 'play', id: host.syncId, at: host.lastPlayAt });
  }
  host.mediaSession();
}

/** Handles the pause media event. */
export function handlePaused(host: AudioPlayerHost, m: HTMLMediaElement): void {
  if (!m.ended) {
    host.playing = false;
    host.send('pause', { currentTime: m.currentTime });
    host.say(host.lbl('pause'));
  }
  host.stopFrames();
  host.flushListen();
  host.save();
  host.mediaSession();
}

/** Handles the durationchange and loadedmetadata media events. */
export function handleDuration(host: AudioPlayerHost, type: string, m: HTMLMediaElement): void {
  host.duration = Number.isFinite(m.duration) ? m.duration : 0;
  if (
    host.isLive === false &&
    !Number.isFinite(m.duration) &&
    m.duration === Infinity
  )
    host.isLive = true;
  if (type === 'loadedmetadata') host.restore(true);
}
