/** Keyboard shortcuts; they only work while the focus is in the player. */
import { formatMediaTime } from '../../controllers/media-time.js';
import { getChapterAt } from './video-player-chapters.js';
import type { WarVideoPlayer } from './war-video-player.js';

/** Seconds that J and L move. */
const JUMP_SECONDS = 10;
const VOLUME_STEP = 0.1;

/** Moves to a position and says where it landed. */
function applySeek(host: WarVideoPlayer, time: number): void {
  host.seek(time);
  const at = host.currentTime;
  const chapter = getChapterAt(host, at)?.title;
  const clock = formatMediaTime(at - host.startTime, host.textLocale);
  host.emitAnnouncement(chapter ? `${clock}, ${chapter}` : clock);
}

/** Raises or lowers the volume; raising it also removes the mute. */
function applyVolumeStep(host: WarVideoPlayer, step: number): void {
  const level = Math.round((host.volume + step) * 10) / 10;
  host.volume = Math.min(1, Math.max(0, level));
  if (step > 0) host.muted = false;
  host.emitAnnouncement(
    `${host.getText('videoVolume')} ${Math.round(host.volume * 100)}%`,
  );
}

/** Goes to the next slower or faster speed. */
function applyRateStep(host: WarVideoPlayer, step: number): void {
  const rates = [...host.playbackRates].sort((a, b) => a - b);
  const next =
    step > 0
      ? rates.find((rate) => rate > host.playbackRate)
      : rates.reverse().find((rate) => rate < host.playbackRate);
  if (next === undefined) return;
  host.playbackRate = next;
  host.emitAnnouncement(`${host.getText('videoSpeed')} ${next}x`);
}

/** Gets the end of the part that can be played. */
const getEnd = (host: WarVideoPlayer): number =>
  host.endTime > 0 ? host.endTime : host.duration;

/** Gets what a key does, or undefined for a key that is not a shortcut. */
function getKeyAction(
  host: WarVideoPlayer,
  key: string,
): (() => void) | undefined {
  const at = host.currentTime;
  const seek = (time: number) => () => applySeek(host, time);
  if (/^[0-9]$/.test(key))
    return seek(
      host.startTime + ((getEnd(host) - host.startTime) * Number(key)) / 10,
    );
  const actions: Record<string, () => void> = {
    ' ': () => host.togglePlay(),
    k: () => host.togglePlay(),
    j: seek(at - JUMP_SECONDS),
    l: seek(at + JUMP_SECONDS),
    arrowleft: seek(at - host.seekStep),
    arrowright: seek(at + host.seekStep),
    home: seek(host.startTime),
    end: seek(getEnd(host)),
    arrowup: () => applyVolumeStep(host, VOLUME_STEP),
    arrowdown: () => applyVolumeStep(host, -VOLUME_STEP),
    m: () => {
      host.muted = !host.muted;
      host.emitAnnouncement(
        host.getText(host.muted ? 'videoMute' : 'videoUnmute'),
      );
    },
    '<': () => applyRateStep(host, -1),
    '>': () => applyRateStep(host, 1),
    c: () => void host.toggleCaptions(),
    f: () => void host.toggleFullscreen(),
    i: () => void host.togglePictureInPicture(),
  };
  return actions[key];
}

/** True when the focused control needs the key for itself. */
function isOwnKey(origin: Element, key: string): boolean {
  const tag = origin.localName;
  if (tag === 'select' || tag === 'textarea') return true;
  // Text typed in a slotted field is not a shortcut.
  if (tag === 'input' && (origin as HTMLInputElement).type !== 'range')
    return true;
  if (tag === 'button' || tag === 'a') return key === ' ' || key === 'enter';
  // Sliders keep their own arrows; the seek bar is handled here.
  if (tag === 'input' && !origin.classList.contains('seek'))
    return /^(arrow|home|end|page)/.test(key);
  return false;
}

/** Handles one key pressed with the focus in the player. */
export function handleShortcutKey(
  host: WarVideoPlayer,
  event: KeyboardEvent,
): void {
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  const origin = event.composedPath()[0] as Element;
  let key = event.key.toLowerCase();
  if (isOwnKey(origin, key)) return;
  // On the seek bar, up and down move in time, as sliders do.
  if (origin.classList.contains('seek')) {
    const aliases: Record<string, string> = {
      arrowup: 'arrowright',
      arrowdown: 'arrowleft',
      pageup: 'l',
      pagedown: 'j',
    };
    key = aliases[key] ?? key;
  }
  const action = getKeyAction(host, key);
  if (!action) return;
  event.preventDefault();
  event.stopPropagation();
  action();
}
