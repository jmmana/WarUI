import { nothing, html, svg } from 'lit';
import { unsafeSVG } from 'lit/directives/unsafe-svg.js';
import { strokeMarkup } from './signature-model.js';
import { getSignaturePadHost } from './signature-pad-host.js';
import { SignaturePadBaseParts } from './signature-pad-base-parts.js';

/** Toolbar and drawing surface templates of the signature pad. */
export abstract class SignaturePadBaseSurface extends SignaturePadBaseParts {
  /** Renders the toolbar unless it is hidden or the pad is read only. @exception default-path */
  private renderToolbar() {
    const host = getSignaturePadHost(this);
    if (host.toolbar === 'none' || host.readonly) return nothing;
    return html`<div
      class="toolbar"
      part="toolbar"
      role="toolbar"
      aria-label=${this.label || this.text('signatureLabel')}
    >
      ${host.tools.split(/\s+/).map((name) => host.toolButton(name))}
      ${this.renderPenColors()} ${this.renderPenWidths()}
      ${this.renderExpandButton()}
    </div>`;
  }

  /** Renders the pen color buttons. @exception default-path */
  private renderPenColors() {
    const host = getSignaturePadHost(this);
    return host.colors
      .split(/\s+/)
      .filter(Boolean)
      .map(
        (color) =>
          html`<button
            type="button"
            aria-label=${color}
            aria-pressed=${host.penColor === color}
            @click=${() => (host.penColor = color)}
          >
            <svg viewBox="0 0 10 10" style="inline-size:1em">
              <circle cx="5" cy="5" r="5" fill=${color} />
            </svg>
          </button>`,
      );
  }

  /** Renders the pen width buttons. @exception default-path */
  private renderPenWidths() {
    const host = getSignaturePadHost(this);
    return host.widths
      .split(/\s+/)
      .filter(Boolean)
      .map(
        (width) =>
          html`<button
            type="button"
            aria-pressed=${host.penWidth === Number(width)}
            @click=${() => (host.penWidth = Number(width))}
          >
            ${this.format(Number(width))}
          </button>`,
      );
  }

  /** Renders the button that expands the pad. @exception default-path */
  private renderExpandButton() {
    const host = getSignaturePadHost(this);
    return host.expandable
      ? html`<button
          type="button"
          data-action="expand"
          @click=${() => (host.expanded = !host.expanded)}
        >
          ${this.text(host.expanded ? 'signatureDone' : 'signatureExpand')}
        </button>`
      : nothing;
  }

  /** Renders the surface of the active mode: draw, type or upload. @exception default-path */
  private renderSurface() {
    const host = getSignaturePadHost(this);
    if (host.mode === 'type') return this.renderTypedSurface();
    if (host.mode === 'upload') return this.renderUploadSurface();
    return this.renderDrawSurface();
  }

  private renderTypedSurface() {
    const host = getSignaturePadHost(this);
    return html`<div class="surface" part="canvas">
      <input
        part="name-input"
        aria-label=${this.text('signatureTyped')}
        placeholder=${this.text('signatureTyped')}
        .value=${host.typedName}
        ?disabled=${host.locked}
        @input=${(e: Event) => {
          const name = (e.target as HTMLInputElement).value;
          if (host.assisted) this.assist(name, 'typed');
          else host.type_(name);
        }}
      />
      <span class="script" part="typed" style="font-family:${host.font}"
        >${host.typedName}</span
      >
    </div>`;
  }

  private renderUploadSurface() {
    const host = getSignaturePadHost(this);
    return html`<div class="surface" part="canvas">
      <input
        type="file"
        accept="image/*"
        aria-label=${this.text('signatureUpload')}
        ?disabled=${host.locked}
        @change=${(e: Event) => host.upload(e)}
      />
      ${host.uploaded
        ? html`<img src=${host.uploaded} alt=${this.label} width="200" />`
        : nothing}
    </div>`;
  }

  /** Renders the drawing canvas with its strokes. @exception default-path */
  private renderDrawSurface() {
    const host = getSignaturePadHost(this);
    const zoom = Math.max(host.zoom, 1);
    return html`<div class="surface" part="canvas">
      <svg
        viewBox="0 0 ${host.padWidth} ${host.padHeight}"
        style="inline-size:${zoom * 100}%"
        tabindex=${this.effectivelyDisabled ? -1 : 0}
        role="application"
        aria-label=${`${this.label || this.text('signatureLabel')}. ${
          host.strokes.length
            ? this.text('signatureStrokes', { count: host.strokes.length })
            : this.text('signatureEmpty')
        }`}
        aria-disabled=${host.locked}
        aria-busy=${host.busy}
        @pointerdown=${host.down}
        @pointermove=${host.move}
        @pointerup=${host.up}
        @pointercancel=${host.up}
        @keydown=${host.key}
        @contextmenu=${(e: Event) => e.preventDefault()}
        @blur=${() => (host.touched = true)}
      >
        ${this.renderBackdrop()} ${host.ruled()} ${this.renderGuides()}
        <g part="ink">
          ${host.visibleStrokes().map(
            (s) => svg`<g>${unsafeSVG(strokeMarkup(s, host.ink))}</g>`,
          )}
        </g>
        ${host.cursor
          ? svg`<circle part="cursor" cx=${host.cursor.x} cy=${host.cursor.y} r="6" fill=${host.cursor.down ? 'currentColor' : 'none'} stroke="currentColor" />`
          : nothing}
      </svg>
      ${this.renderPlaceholder()}
    </div>`;
  }

  /** Renders the background of the canvas. @exception default-path */
  private renderBackdrop() {
    const host = getSignaturePadHost(this);
    return html`${host.background
      ? svg`<rect width="100%" height="100%" fill=${host.background} />`
      : nothing}
    ${host.backgroundImage
      ? svg`<image href=${host.backgroundImage} width="100%" height="100%" preserveAspectRatio="xMidYMid slice" />`
      : nothing}`;
  }

  /** Renders the signature line and other guides. @exception default-path */
  private renderGuides() {
    const host = getSignaturePadHost(this);
    return html`${host.signatureLine
      ? svg`<g part="baseline" stroke="currentColor" opacity="0.6">
          <line x1="30" y1=${host.padHeight * 0.75} x2=${host.padWidth - 30} y2=${host.padHeight * 0.75} />
          <text x=${this.direction === 'rtl' ? host.padWidth - 30 : 30} y=${host.padHeight * 0.75 - 6} font-size="22" stroke="none" fill="currentColor">×</text>
          <text x=${host.padWidth / 2} y=${host.padHeight * 0.75 + 20} text-anchor="middle" font-size="14" stroke="none" fill="currentColor">${this.text('signatureSignHere')}</text>
        </g>`
      : nothing}
    ${host.trace
      ? svg`<path part="trace" d=${host.trace} fill="none" stroke="currentColor" stroke-width="3" opacity=${host.traceOpacity} />`
      : nothing}`;
  }

  /** Renders the placeholder shown while the pad is empty. @exception default-path */
  private renderPlaceholder() {
    const host = getSignaturePadHost(this);
    return this.isEmpty() &&
      !host.current &&
      (host.placeholder || !host.signatureLine)
      ? html`<div class="placeholder" part="placeholder">
          <slot name="placeholder"
            >${host.placeholder || this.text('signatureSignHere')}</slot
          >
        </div>`
      : nothing;
  }
}
