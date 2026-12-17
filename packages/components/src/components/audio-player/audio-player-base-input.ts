import { audioPlayerClamp, audioPlayerSpokenTime } from './audio-player-model.js';
import { getAudioPlayerHost } from './audio-player-host.js';
import { AudioPlayerQueueBase } from './audio-player-base-queue.js';

/** Holds the scrubbing, keyboard and drop handlers. */
export abstract class AudioPlayerInputBase extends AudioPlayerQueueBase {
  // ---------- input ----------
  seekFraction(f: number): void {
    if (this.duration > 0) this.seek(audioPlayerClamp(f, 0, 1) * this.duration);
  }

  private fractionAt(event: PointerEvent): number {
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
    const f = rect.width ? (event.clientX - rect.left) / rect.width : 0;
    return audioPlayerClamp(
      this.mirrorTimeline && this.resolvedDir === 'rtl' ? 1 - f : f,
      0,
      1,
    );
  }

  private onScrubDown = (event: PointerEvent): void => {
    const host = getAudioPlayerHost(this);
    host.scrubbing = true;
    host.wasPlayingBeforeScrub = this.playing;
    (event.currentTarget as HTMLElement).setPointerCapture?.(event.pointerId);
    this.preview(this.fractionAt(event));
  };

  private onScrubMove = (event: PointerEvent): void => {
    const host = getAudioPlayerHost(this);
    const f = this.fractionAt(event);
    this.hovering = f;
    if (host.scrubbing) this.preview(f);
    else this.requestUpdate();
  };

  private onScrubUp = (event: PointerEvent): void => {
    const host = getAudioPlayerHost(this);
    if (!host.scrubbing) return;
    const f = this.fractionAt(event);
    host.scrubbing = false;
    this.seekFraction(f);
    void host.wasPlayingBeforeScrub;
  };

  private preview(f: number): void {
    this.currentTime = f * this.duration;
    if (this.scrubMode === 'live') this.media.currentTime = this.currentTime;
  }

  /** The text a screen reader speaks for the timeline. */
  get valueText(): string {
    return `${audioPlayerSpokenTime(this.currentTime, this.locale || this.language)} of ${audioPlayerSpokenTime(this.duration, this.locale || this.language)}`;
  }

  private onScrubKey = (event: KeyboardEvent): void => {
    const step = this.keyboardSeekStep;
    const map: Record<string, () => void> = {
      ArrowRight: () =>
        this.seek(
          this.currentTime +
            (this.resolvedDir === 'rtl' && this.mirrorTimeline ? -step : step),
        ),
      ArrowLeft: () =>
        this.seek(
          this.currentTime -
            (this.resolvedDir === 'rtl' && this.mirrorTimeline ? -step : step),
        ),
      ArrowUp: () => this.seek(this.currentTime + step),
      ArrowDown: () => this.seek(this.currentTime - step),
      PageUp: () => this.seek(this.currentTime + step * 2),
      PageDown: () => this.seek(this.currentTime - step * 2),
      Home: () => this.seek(0),
      End: () => this.seek(this.duration),
    };
    const run = map[event.key];
    if (run) {
      event.preventDefault();
      event.stopPropagation();
      run();
    }
  };

  private onKey = (event: KeyboardEvent): void => {
    const target = event.composedPath()[0] as HTMLElement | undefined;
    if (event.key === 'Escape' && (this.menu || this.showShortcutsHelp)) {
      this.menu = '';
      this.showShortcutsHelp = false;
      this.shadowRoot?.querySelector<HTMLElement>('[data-opener]')?.focus();
      this.requestUpdate();
      return;
    }
    if (!this.enableHotkeys || event.ctrlKey || event.metaKey || event.altKey)
      return;
    if (
      target?.matches?.('input, select, textarea') ||
      target?.getAttribute?.('role') === 'slider'
    )
      return;
    if (
      target?.tagName === 'BUTTON' &&
      (event.key === ' ' || event.key === 'Enter')
    )
      return;
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    const map: Record<string, () => void> = {
      ' ': () => this.toggle(),
      k: () => this.toggle(),
      j: () => this.skipBackward(),
      l: () => this.skipForward(),
      ArrowLeft: () => this.seek(this.currentTime - this.keyboardSeekStep),
      ArrowRight: () => this.seek(this.currentTime + this.keyboardSeekStep),
      ArrowUp: () => this.setVolume(this.volume + 0.1),
      ArrowDown: () => this.setVolume(this.volume - 0.1),
      m: () => this.toggleMute(),
      Home: () => this.seek(0),
      End: () => this.seek(this.duration),
      '?': () => (this.showShortcutsHelp = !this.showShortcutsHelp),
      '>': () => this.setPlaybackRate(this.playbackRate + 0.25),
      '<': () => this.setPlaybackRate(this.playbackRate - 0.25),
    };
    const run = map[key];
    if (run) {
      event.preventDefault();
      run();
    }
  };

  private onDrop = (event: DragEvent): void => {
    if (!this.allowFileDrop) return;
    event.preventDefault();
    const f = event.dataTransfer?.files?.[0];
    if (f) {
      this.file = f;
      this.trackTitle ||= f.name ?? '';
      this.send('file-drop', { name: f.name ?? '', size: f.size });
    }
  };
}
