import { WarChatExtra, extraStyles } from './base.js';
import { css, nothing, html } from 'lit';
import { safeUrl } from './media-url.js';

/**
 * Audio part with a play button and an accessible time display (CHAT-A08-F07).
 * @tag war-chat-audio
 * @attr src - Audio URL (http, https, blob or relative).
 * @attr label - Accessible name.
 * @attr duration - Known duration in seconds, used before metadata loads.
 * @csspart play - Play or pause button.
 * @csspart track - Progress element.
 * @csspart time - Elapsed and total time.
 */
export class WarChatAudio extends WarChatExtra {
  static override styles = [
    WarChatExtra.styles,
    extraStyles,
    css`
      progress {
        inline-size: 8rem;
        accent-color: var(--war-color-primary);
      }
    `,
  ];
  static override properties = {
    ...WarChatExtra.properties,
    src: { type: String },
    label: { type: String },
    duration: { type: Number },
    playing: { state: true },
    elapsed: { state: true },
  };
  declare src: string;
  declare label: string;
  declare duration: number;
  declare playing: boolean;
  declare elapsed: number;
  private audio: HTMLAudioElement | null = null;

  constructor() {
    super();
    this.src = '';
    this.label = '';
    this.duration = 0;
    this.playing = false;
    this.elapsed = 0;
  }

  private clock(seconds: number): string {
    const s = Math.max(0, Math.floor(seconds));
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  }

  toggle(): void {
    const src = safeUrl(this.src);
    if (!src) return;
    if (!this.audio) {
      const a = this.ownerDocument.createElement('audio');
      a.src = src;
      a.addEventListener('timeupdate', () => {
        this.elapsed = a.currentTime;
        if (Number.isFinite(a.duration)) this.duration = a.duration;
      });
      a.addEventListener('ended', () => {
        this.playing = false;
      });
      this.audio = a;
    }
    if (this.playing) {
      this.audio.pause();
      this.playing = false;
    } else {
      void this.audio.play?.();
      this.playing = true;
    }
  }

  override disconnectedCallback(): void {
    this.audio?.pause?.();
    super.disconnectedCallback();
  }

  protected override render() {
    if (!safeUrl(this.src)) return nothing;
    const label = this.playing ? this.t.pauseAudio : this.t.playAudio;
    return html`<button
        part="play"
        type="button"
        aria-pressed=${this.playing ? 'true' : 'false'}
        aria-label=${`${label}: ${this.label}`}
        @click=${() => this.toggle()}
      >
        ${label}</button
      ><progress
        part="track"
        max=${this.duration || 1}
        .value=${this.elapsed}
        aria-label=${this.label}
      ></progress
      ><span part="time"
        >${this.clock(this.elapsed)} / ${this.clock(this.duration)}</span
      >`;
  }
}
