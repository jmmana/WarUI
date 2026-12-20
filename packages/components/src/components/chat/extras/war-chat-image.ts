import { WarChatExtra, extraStyles } from './base.js';
import { css, html, nothing } from 'lit';
import { safeUrl } from './media-url.js';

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
