import { audioPlayerFormatTime, isAudioPlayerIsRtl, audioPlayerLabels, getAudioPlayerSpokenTime } from './audio-player-model.js';
import type { AudioPlayerHost } from './audio-player-host.js';

/** Executes asText for WarAudioPlayer. */
export function getAsText(host: AudioPlayerHost): string[] {
  return [
    `${host.trackTitle || host.lbl('player')}${host.artist ? ` - ${host.artist}` : ''}`,
    `${host.tf(host.currentTime)} / ${host.tf(host.duration)}`,
    ...host.chapters.map((c) => c.title),
  ];
}

/** Executes lbl for WarAudioPlayer. */
export function getLbl(host: AudioPlayerHost, key: string): string {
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
export function getResolvedDir(host: AudioPlayerHost): 'ltr' | 'rtl' {
  if (host.dir === 'ltr' || host.dir === 'rtl') return host.dir;
  const lang =
    host.locale ||
    host.getAttribute('lang') ||
    host.ownerDocument.documentElement.lang;
  return lang ? (isAudioPlayerIsRtl(lang) ? 'rtl' : 'ltr') : host.direction;
}

/** Executes tf for WarAudioPlayer. */
export function getTf(host: AudioPlayerHost, seconds: number): string {
  return audioPlayerFormatTime(
    seconds,
    host.locale || host.language,
    host.numberingSystem,
  );
}

/** Executes nf for WarAudioPlayer. */
export function getNf(host: AudioPlayerHost, value: number): string {
  return new Intl.NumberFormat(
    host.locale || host.language,
    host.numberingSystem ? { numberingSystem: host.numberingSystem } : {},
  ).format(value);
}

/** Computes reduced for WarAudioPlayer. */
export function isReduced(host: AudioPlayerHost): boolean {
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
export function applySay(host: AudioPlayerHost, message: string): void {
  if (host.announceChanges) host.speak(message);
}

/** Computes valueText for WarAudioPlayer. */
export function getValueText(host: AudioPlayerHost): string {
  return `${getAudioPlayerSpokenTime(host.currentTime, host.locale || host.language)} ${host.lbl('of')} ${getAudioPlayerSpokenTime(host.duration, host.locale || host.language)}`;
}
