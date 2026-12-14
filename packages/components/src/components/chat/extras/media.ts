import { html, css, nothing } from 'lit';
import { defineWarElement } from '../../../base/registration.js';
import { WarChatExtra, extraStyles } from './base.js';

const safeUrl = (url: string, allowData = false): string =>
  /^(https?:|blob:|\/|\.\/|\.\.\/)/i.test(url) ||
  (allowData && /^data:image\/(png|jpe?g|gif|webp|avif);/i.test(url))
    ? url
    : '';

/**
 * Message image with a lightbox, and a placeholder that reveals while an image is generated
 * (CHAT-A08-F04, F06).
 * @tag war-chat-image
 * @attr src - Image URL (http, https, blob, relative, or a raster data URL).
 * @attr alt - Required text alternative.
 * @attr generating - Shows the placeholder and hides the image until `generating` is removed.
 * @attr progress - 0 to 1 while generating; omitted means indeterminate.
 * @fires war-chat-image-open - `detail: { src }`.
 * @fires war-chat-image-close
 * @csspart image - The thumbnail.
 * @csspart placeholder - The generating placeholder.
 * @csspart lightbox - The dialog.
 * @csspart close - The close button.
 */
export class WarChatImage extends WarChatExtra {
  static override styles = [
    WarChatExtra.styles,
    extraStyles,
    css`
      :host {
        display: inline-block;
        position: relative;
      }
      img {
        display: block;
        max-inline-size: 100%;
        border-radius: var(--war-radius-md, 0.5rem);
        cursor: zoom-in;
        transition: opacity var(--war-duration-normal, 200ms);
      }
      [part='placeholder'] {
        display: grid;
        place-items: center;
        aspect-ratio: var(--war-chat-image-ratio, 1);
        min-inline-size: 8rem;
        border-radius: var(--war-radius-md, 0.5rem);
        background: var(--war-color-surface-variant);
        color: var(--war-color-on-surface-muted);
        overflow: hidden;
      }
      [part='placeholder']::after {
        content: '';
        position: absolute;
        inset: 0;
        background: linear-gradient(
          90deg,
          transparent,
          var(--war-color-surface-hover, var(--war-color-surface)),
          transparent
        );
        animation: shimmer 1.4s linear infinite;
      }
      @keyframes shimmer {
        from {
          transform: translateX(-100%);
        }
        to {
          transform: translateX(100%);
        }
      }
      :host([motion='reduced']) [part='placeholder']::after {
        animation: none;
      }
      dialog {
        border: none;
        padding: 0;
        max-inline-size: 95vw;
        max-block-size: 95vh;
        background: var(--war-color-surface);
        border-radius: var(--war-radius-md, 0.5rem);
      }
      dialog::backdrop {
        background: var(--war-color-overlay);
      }
      dialog img {
        cursor: default;
        max-inline-size: 95vw;
        max-block-size: 90vh;
      }
    `,
  ];
  static override properties = {
    ...WarChatExtra.properties,
    src: { type: String },
    alt: { type: String },
    generating: { type: Boolean, reflect: true },
    progress: { type: Number },
    open: { state: true },
  };
  declare src: string;
  declare alt: string;
  declare generating: boolean;
  declare progress: number | undefined;
  declare open: boolean;

  constructor() {
    super();
    this.src = '';
    this.alt = '';
    this.generating = false;
    this.open = false;
  }

  protected override willUpdate(): void {
    if (this.reducedMotion) this.setAttribute('motion', 'reduced');
    else this.removeAttribute('motion');
  }

  show(): void {
    if (!safeUrl(this.src, true)) return;
    this.open = true;
    this.emit('chat-image-open', { src: this.src });
  }

  hide(): void {
    this.open = false;
    this.emit('chat-image-close', {});
  }

  protected override updated(): void {
    const dialog = this.shadowRoot?.querySelector('dialog');
    if (!dialog) return;
    if (this.open && !dialog.open) {
      if (typeof dialog.showModal === "function") dialog.showModal();
      else dialog.setAttribute("open", "");
    }
    if (!this.open && dialog.open) dialog.close?.();
  }

  protected override render() {
    const src = safeUrl(this.src, true);
    if (this.generating)
      return html`<div
        part="placeholder"
        role="progressbar"
        aria-label=${this.t.imageGenerating}
        aria-valuemin="0"
        aria-valuemax="100"
        aria-valuenow=${this.progress === undefined ? nothing : Math.round(this.progress * 100)}
      >
        ${this.t.imageGenerating}
      </div>`;
    if (!src) return nothing;
    return html`<button
        type="button"
        part="image"
        aria-label=${`${this.t.openImage}: ${this.alt}`}
        @click=${() => this.show()}
      >
        <img src=${src} alt=${this.alt} loading="lazy" /></button
      ><dialog
        part="lightbox"
        aria-label=${this.alt}
        @close=${() => {
          if (this.open) this.hide();
        }}
        @click=${(e: Event) => {
          if (e.target === e.currentTarget) this.hide();
        }}
      >
        <img src=${src} alt=${this.alt} />
        <button part="close" type="button" @click=${() => this.hide()}>
          ${this.t.closeImage}
        </button>
      </dialog>`;
  }
}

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

export interface WarChatCitationSource {
  id: string;
  title: string;
  url: string;
}

/**
 * Numbered source list that highlights the matching marker and back (CHAT-A08-F03).
 * Markers in the text are elements with `data-source="<id>"` inside `scope`.
 * @tag war-chat-citations
 * @attr scope - CSS selector of the text that holds the markers.
 * @fires war-chat-citation-focus - `detail: { id }`.
 * @csspart list - The ordered list.
 * @csspart item - One source.
 * @csspart marker - The number.
 */
export class WarChatCitations extends WarChatExtra {
  static override styles = [
    WarChatExtra.styles,
    extraStyles,
    css`
      :host {
        display: block;
      }
      ol {
        margin: 0;
        padding-inline-start: var(--war-space-lg, 1.5rem);
      }
      li[data-active] {
        background: var(--war-color-primary-container, var(--war-color-surface-variant));
        border-radius: var(--war-radius-sm, 0.375rem);
      }
      a {
        color: var(--war-color-primary);
      }
    `,
  ];
  static override properties = {
    ...WarChatExtra.properties,
    sources: { attribute: false },
    scope: { type: String },
    active: { state: true },
  };
  declare sources: WarChatCitationSource[];
  declare scope: string;
  declare active: string;

  constructor() {
    super();
    this.sources = [];
    this.scope = '';
    this.active = '';
  }

  private area(): Element | null {
    const root = this.getRootNode() as Document | ShadowRoot;
    return this.scope ? root.querySelector(this.scope) : null;
  }

  /** Highlights a source and the markers that cite it, or clears both with an empty id. */
  highlight(id: string): void {
    this.active = id;
    for (const m of this.area()?.querySelectorAll('[data-source]') ?? []) {
      if (id && m.getAttribute('data-source') === id) m.setAttribute('data-active', '');
      else m.removeAttribute('data-active');
    }
    if (id) this.emit('chat-citation-focus', { id });
  }

  override connectedCallback(): void {
    super.connectedCallback();
    const over = (e: Event) => {
      const id = (e.target as Element | null)?.closest?.('[data-source]')?.getAttribute('data-source');
      if (id) this.highlight(id);
    };
    const out = () => this.highlight('');
    queueMicrotask(() => {
      const area = this.area();
      area?.addEventListener('mouseover', over);
      area?.addEventListener('focusin', over);
      area?.addEventListener('mouseout', out);
      area?.addEventListener('focusout', out);
      this.disposables.add(() => {
        area?.removeEventListener('mouseover', over);
        area?.removeEventListener('focusin', over);
        area?.removeEventListener('mouseout', out);
        area?.removeEventListener('focusout', out);
      });
    });
  }

  protected override render() {
    return html`<ol part="list">
      ${this.sources.map(
        (s, i) => html`<li
          part="item"
          ?data-active=${this.active === s.id}
          @mouseenter=${() => this.highlight(s.id)}
          @mouseleave=${() => this.highlight('')}
          @focusin=${() => this.highlight(s.id)}
        >
          <span part="marker" class="sr-only">${i + 1}.</span>
          ${/^https?:/i.test(s.url)
            ? html`<a href=${s.url} rel="noopener noreferrer nofollow">${s.title}</a>`
            : s.title}
        </li>`,
      )}
    </ol>`;
  }
}

defineWarElement('chat-image', WarChatImage);
defineWarElement('chat-audio', WarChatAudio);
defineWarElement('chat-citations', WarChatCitations);

declare global {
  interface HTMLElementTagNameMap {
    'war-chat-image': WarChatImage;
    'war-chat-audio': WarChatAudio;
    'war-chat-citations': WarChatCitations;
  }
}
