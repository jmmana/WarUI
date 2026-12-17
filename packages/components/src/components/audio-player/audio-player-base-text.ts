import { audioPlayerLabels, audioPlayerIsRtl, audioPlayerFormatTime, type WarAudioPlayerTrack } from './audio-player-model.js';
import { getAudioPlayerHost } from './audio-player-host.js';
import { AudioPlayerSurfacePropertiesBase } from './audio-player-base-surface-properties.js';

/** Holds the labels, formatting helpers, state getters and attribute handling. */
export abstract class AudioPlayerTextBase extends AudioPlayerSurfacePropertiesBase {
  override asText(): string[] {
    return [
      `${this.trackTitle || this.lbl('player')}${this.artist ? ` - ${this.artist}` : ''}`,
      `${this.tf(this.currentTime)} / ${this.tf(this.duration)}`,
      ...this.chapters.map((c) => c.title),
    ];
  }


  // ---------- text ----------
  /** A label in the active language. */
  lbl(key: string): string {
    const lang =
      (this.locale || this.language || 'en').toLowerCase().split('-')[0] ??
      'en';
    return (
      this.messages?.[key] ??
      audioPlayerLabels[lang]?.[key] ??
      audioPlayerLabels.en?.[key] ??
      key
    );
  }

  get resolvedDir(): 'ltr' | 'rtl' {
    if (this.dir === 'ltr' || this.dir === 'rtl') return this.dir;
    const lang =
      this.locale ||
      this.getAttribute('lang') ||
      this.ownerDocument.documentElement.lang;
    return lang ? (audioPlayerIsRtl(lang) ? 'rtl' : 'ltr') : this.direction;
  }

  private tf(seconds: number): string {
    return audioPlayerFormatTime(
      seconds,
      this.locale || this.language,
      this.numberingSystem,
    );
  }

  private nf(value: number): string {
    return new Intl.NumberFormat(
      this.locale || this.language,
      this.numberingSystem ? { numberingSystem: this.numberingSystem } : {},
    ).format(value);
  }

  get reduced(): boolean {
    if (!this.respectReducedMotion) return false;
    return (
      this.motion === 'reduce' ||
      (this.motion === 'auto' &&
        !!this.ownerDocument.defaultView?.matchMedia?.(
          '(prefers-reduced-motion: reduce)',
        )?.matches)
    );
  }

  private say(message: string): void {
    if (this.announceChanges) this.speak(message);
  }


  // ---------- state getters ----------
  get paused(): boolean {
    return !this.playing;
  }

  get ended(): boolean {
    return this.media.ended === true;
  }

  get state(): 'idle' | 'loading' | 'playing' | 'paused' | 'ended' | 'error' {
    if (this.error) return 'error';
    if (this.buffering && (this.playing || this.autoplay)) return 'loading';
    if (this.ended) return 'ended';
    if (this.playing) return 'playing';
    return this.currentTime > 0 ? 'paused' : 'idle';
  }

  get buffered(): [number, number][] {
    const out: [number, number][] = [];
    const r = this.media.buffered;
    for (let i = 0; r && i < r.length; i++) out.push([r.start(i), r.end(i)]);
    return out;
  }

  get currentChapter(): number {
    const host = getAudioPlayerHost(this);
    return host.chapterIndex;
  }

  get activeCue(): number {
    const host = getAudioPlayerHost(this);
    return host.cueIndex;
  }

  get effectiveVolume(): number {
    return this.muted ? 0 : this.volume;
  }

  get queue(): WarAudioPlayerTrack[] {
    return this.playlist;
  }

  get displayTitle(): string {
    return this.trackTitle || (this.src ? this.lbl('untitled') : '');
  }

  get activeTrack(): WarAudioPlayerTrack | undefined {
    return this.playlist[this.activeTrackIndex];
  }

  get autoplayBlocked(): boolean {
    const host = getAudioPlayerHost(this);
    return host.autoplayBlockedState;
  }


  static override get observedAttributes(): string[] {
    return [...super.observedAttributes, 'dir'];
  }

  override attributeChangedCallback(
    name: string,
    old: string | null,
    value: string | null,
  ): void {
    super.attributeChangedCallback(name, old, value);
    if (name === 'dir') this.requestUpdate();
  }

  private lastLayout = '';
}
