/** `start-time` and `end-time`: stopping or repeating a part of the video. */
import { getTimes } from '../video-player-media.js';
import type { VideoPlayerBase } from '../video-player-base.js';

/** Stops or restarts at the end of the clip. */
export function applyClipEnd(
  host: VideoPlayerBase,
  video: HTMLVideoElement,
): void {
  if (!(host.endTime > 0) || video.currentTime < host.endTime) return;
  if (host.loop) {
    video.currentTime = host.startTime;
    return;
  }
  if (video.paused) return;
  video.pause();
  host.state = 'ended';
  host.emitPlayerEvent('ended', getTimes(video));
}

/** Goes back to the start of the clip and plays on. */
export function applyRestart(
  host: VideoPlayerBase,
  video: HTMLVideoElement,
): void {
  video.currentTime = host.startTime;
  void video.play()?.catch(() => {});
}
