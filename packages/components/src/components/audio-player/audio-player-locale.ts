import { audioPlayerFormatTime, audioPlayerIsRtl, audioPlayerLabels, audioPlayerSpokenTime } from './audio-player-model.js';
import type { AudioPlayerHost } from './audio-player-host.js';
import type { WarAudioPlayer } from './war-audio-player.js';

/** Executes asText for WarAudioPlayer. */
export function asText(host: AudioPlayerHost): string[] {
  return [
    `${host.trackTitle || host.lbl('player')}${host.artist ? ` - ${host.artist}` : ''}`,
    `${host.tf(host.currentTime)} / ${host.tf(host.duration)}`,
    ...host.chapters.map((c) => c.title),
  ];
}

/** Executes lbl for WarAudioPlayer. */
export function lbl(host: AudioPlayerHost, key: string): string {
  const lang =
    (host.locale || host.language || 'en').toLowerCase().split('-')[0] ??
    'en';
  return (
    host.messages?.[key] ??
    audioPlayerLabels[lang]?.[key] ??
    audioPlayerLabels.en?.[key] ??
    key
  );
}

/** Computes resolvedDir for WarAudioPlayer. */
export function resolvedDir(host: AudioPlayerHost): 'ltr' | 'rtl' {
  if (host.dir === 'ltr' || host.dir === 'rtl') return host.dir;
  const lang =
    host.locale ||
    host.getAttribute('lang') ||
    host.ownerDocument.documentElement.lang;
  return lang ? (audioPlayerIsRtl(lang) ? 'rtl' : 'ltr') : host.direction;
}

/** Executes tf for WarAudioPlayer. */
export function tf(host: AudioPlayerHost, seconds: number): string {
  return audioPlayerFormatTime(
    seconds,
    host.locale || host.language,
    host.numberingSystem,
  );
}

/** Executes nf for WarAudioPlayer. */
export function nf(host: AudioPlayerHost, value: number): string {
  return new Intl.NumberFormat(
    host.locale || host.language,
    host.numberingSystem ? { numberingSystem: host.numberingSystem } : {},
  ).format(value);
}

/** Computes reduced for WarAudioPlayer. */
export function reduced(host: AudioPlayerHost): boolean {
  if (!host.respectReducedMotion) return false;
  return (
    host.motion === 'reduce' ||
    (host.motion === 'auto' &&
      !!host.ownerDocument.defaultView?.matchMedia?.(
        '(prefers-reduced-motion: reduce)',
      )?.matches)
  );
}

/** Executes say for WarAudioPlayer. */
export function say(host: AudioPlayerHost, message: string): void {
  if (host.announceChanges) host.speak(message);
}

/** Computes valueText for WarAudioPlayer. */
export function valueText(host: AudioPlayerHost): string {
  return `${audioPlayerSpokenTime(host.currentTime, host.locale || host.language)} of ${audioPlayerSpokenTime(host.duration, host.locale || host.language)}`;
}
