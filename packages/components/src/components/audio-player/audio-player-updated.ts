import type { PropertyValues } from 'lit';
import type { AudioPlayerHost } from './audio-player-host.js';
import type { AudioPlayerBaseBehavior2 } from './audio-player-base-behavior-2.js';
import { hasNewValue } from '../../base/new-value.js';

/** Writes the progress, buffered and volume custom properties on the root element. */
export function updateProgressStyles(root: HTMLElement | undefined | null, host: AudioPlayerHost): void {
  if (root) {
    const total = host.duration > 0 ? host.duration : 0;
    root.style.setProperty(
      '--_progress',
      `${total ? (host.currentTime / total) * 100 : 0}%`,
    );
    const b = host.buffered.at(-1);
    root.style.setProperty(
      '--_buffered',
      `${total && b ? (b[1] / total) * 100 : 0}%`,
    );
    root.style.setProperty('--_volume', `${host.effectiveVolume * 100}%`);
  }
}

/** Runs the side effects of the properties that changed in the last update. */
export function applyChangedProperties(host: AudioPlayerHost, changed: PropertyValues): void {
  if (hasNewValue(host, changed, 'transcriptSrc') && host.transcriptSrc)
    void host.fetchCues(host.transcriptSrc);
  if (changed.has('activeTrackLang') && host.activeTrackLang)
    void host.setCaptionTrack(host.activeTrackLang);
  if (changed.has('playlist') || changed.has('activeTrackIndex'))
    host.syncTrack();
  if (changed.has('chapters') || changed.has('currentTime'))
    host.syncChapter();
  if (changed.has('sleepTimerMinutes') && host.sleepTimerMinutes)
    host.setSleepTimer(host.sleepTimerMinutes);
  if (changed.has('playbackGroup')) host.joinGroup();
  if (changed.has('crossTabSync') || changed.has('syncChannel'))
    host.openChannel();
  if (hasNewValue(host, changed, 'peaks') || changed.has('src')) host.maybePeaks();
  if (
    changed.has('trackTitle') ||
    changed.has('artist') ||
    changed.has('artwork') ||
    changed.has('enableMediaSession')
  )
    host.mediaSession();
  if (changed.has('showSpeed') || changed.has('visualizer'))
    host.stopFrames();
}

/** Mirrors the player state on host attributes and announces locale or direction changes. */
export function syncStateAttributes(element: AudioPlayerBaseBehavior2, host: AudioPlayerHost, locale: string): void {
    element.toggleAttribute('data-reduced', host.reduced);
    element.setAttribute('data-war-state', host.state);
    element.setAttribute('data-war-muted', String(host.muted));
    element.setAttribute('data-war-variant', host.variant);
    element.setAttribute('data-resolved-dir', host.resolvedDir);
    const layout = `${locale}|${host.resolvedDir}`;
    if (host.lastLayout && layout !== host.lastLayout)
      host.send('locale-change', {
        locale,
        dir: host.resolvedDir,
      });
    host.lastLayout = layout;
}
