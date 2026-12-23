import { html, nothing, type TemplateResult } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { serializeColor, type WarColorPickerColor } from './color.js';
import { features, type OverlayHost, type PickerHost } from './features.js';
import { WarColorPickerBasePanel } from './war-color-picker-base-panel.js';

/** Style, panel body and canvas painting of the color picker. */
export abstract class WarColorPickerBaseRender extends WarColorPickerBasePanel {
  /** Parses the aspect ratio of the area as width over height, falling back to 1.5. @exception default-path */
  protected get ratio(): number {
    const [w, h] = this.aspectRatio.split(':').map(Number);
    return w && h && w > 0 && h > 0 ? w / h : 1.5;
  }

  /** Builds the thumb position CSS from the current colour. @exception default-path */
  protected thumbCss(vertical: boolean): string {
    return `
.slider.value .thumb {
  left: ${this.color.v}%;
}
.area .thumb {
  left: ${this.color.s}%;
  top: ${100 - this.color.v}%;
}
.hue .thumb {
  left: ${vertical ? 50 : (this.color.h / 360) * 100}%;
  top: ${vertical ? (this.color.h / 360) * 100 : 50}%;
}
.alpha .thumb {
  left: ${vertical ? 50 : this.color.a * 100}%;
  top: ${vertical ? this.color.a * 100 : 50}%;
}
    `;
  }

  /** Renders the sizing, thumb and layout styles of the panel. @exception default-path */
  protected renderStyles(): TemplateResult {
    const width =
      this.size === 'compact' ? 180 : this.size === 'expanded' ? 320 : 240;
    const gap =
      this.size === 'compact' ? 8 : this.size === 'expanded' ? 16 : 12;
    const vertical = this.sliderOrientation === 'vertical';
    const tracks = this.panelList
      .filter((p) => p === 'hue' || p === 'alpha')
      .map(() => 'max(24px, var(--war-color-picker-slider, 24px))')
      .join(' ');
    // A property binding: server rendering cannot bind text inside a style element.
    const css = `
        .panel {
          width: var(--war-color-picker-width, ${width}px);
          padding: var(--war-color-picker-gap, ${gap}px);
        }
        .layout {
          gap: var(--war-color-picker-gap, ${gap}px);
        }
        .slider {
          height: max(
            24px,
            var(
              --war-color-picker-slider,
              ${this.size === 'compact' ? 16 : this.size === 'expanded' ? 32 : 24}px
            )
          );
        }
        .vertical .slider {
          height: 100%;
        }
        ${features.disc?.thumbCss(this as unknown as PickerHost) ?? ''}
          ${features.overlay?.css ?? ''}
          ${
            this.responsive
              ? `.panel { width: 100%; min-width: ${Math.max(0, this.minSize)}px; ${this.maxSize > 0 ? `max-width: ${this.maxSize}px;` : ''} box-sizing: border-box; }`
              : ''
          }
          .area {
          aspect-ratio: ${this.ratio};
        }
        ${this.thumbCss(vertical)}
        ${features.overlay?.placement(this as unknown as OverlayHost) ?? ''}
          .vertical {
          grid-template-columns: ${this.position === 'start' ? `${tracks} minmax(0, 1fr)` : `minmax(0, 1fr) ${tracks}`};
        }
      `;
    return html`<style .textContent=${css}></style>`;
  }

  /** Renders the backdrop, dialog and panels when inline or open. @exception default-path */
  protected renderPanelBody(): TemplateResult | typeof nothing {
    const vertical = this.sliderOrientation === 'vertical';
    return this.displayMode === 'inline' || this.isOpen
        ? html`${this.modalLike ? html`<div class="backdrop" data-backdrop></div>` : nothing}
            <div
              id=${this.panelId}
              data-density=${this.density}
              class=${
                this.displayMode === 'inline'
                  ? 'panel'
                  : `panel overlay ${this.displayMode}`
              }
              role=${this.displayMode === 'inline' ? 'group' : 'dialog'}
              aria-modal=${this.modalLike ? 'true' : nothing}
              data-commit-mode=${this.modalLike ? this.commitMode : nothing}
              aria-label="Color picker"
              data-sheet-height=${this.displayMode === 'bottom-sheet' ? this.sheetHeight : nothing}
              @keydown=${(event: KeyboardEvent) => features.overlay?.trapFocus(this as unknown as OverlayHost, event)}
            >
              ${this.displayMode === 'bottom-sheet' ? features.overlay?.grab(this as unknown as OverlayHost) : nothing}
              <div class=${vertical ? 'layout vertical' : 'layout'}>
                ${repeat(
                  this.panelList,
                  (p) => p,
                  (p) => this.panel(p),
                )}
              </div>
              ${this.confirming ? features.overlay?.footer(this as unknown as OverlayHost) : nothing}
            </div>`
        : nothing;
  }

  /** Repaints every canvas of the picker. @exception default-path */
  protected paint(): void {
    for (const canvas of this.shadowRoot?.querySelectorAll<HTMLCanvasElement>(
      'canvas',
    ) ?? [])
      this.paintCanvas(canvas);
  }

  /** Paints one canvas by its data-paint kind. @exception default-path */
  protected paintCanvas(canvas: HTMLCanvasElement): void {
    const kind = canvas.dataset.paint;
    if (kind === 'disc') {
      features.disc?.paint(this as unknown as PickerHost, canvas);
      return;
    }
    const area = kind === 'area',
      vertical =
        !area &&
        this.sliderOrientation === 'vertical' &&
        (kind === 'hue' || kind === 'alpha');
    canvas.width = area ? 180 : vertical ? 24 : 180;
    canvas.height = area ? 120 : vertical ? 120 : 24;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    if (area) this.paintArea(ctx, canvas);
    else this.paintStrip(ctx, canvas, kind, vertical);
  }

  /** Paints the saturation and value area of the current hue. */
  protected paintArea(
    ctx: CanvasRenderingContext2D,
    canvas: HTMLCanvasElement,
  ): void {
    const color = (c: WarColorPickerColor) => serializeColor(c, 'rgb');
    ctx.fillStyle = color({ h: this.color.h, s: 100, v: 100 });
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const saturation = ctx.createLinearGradient(0, 0, canvas.width, 0);
    saturation.addColorStop(0, color({ h: 0, s: 0, v: 100 }));
    saturation.addColorStop(1, color({ h: 0, s: 0, v: 100, a: 0 }));
    ctx.fillStyle = saturation;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const value = ctx.createLinearGradient(0, 0, 0, canvas.height);
    value.addColorStop(0, color({ h: 0, s: 0, v: 0, a: 0 }));
    value.addColorStop(1, color({ h: 0, s: 0, v: 0 }));
    ctx.fillStyle = value;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  /** Paints a checkerboard and the hue, alpha, value or swatch fill over it. */
  protected paintStrip(
    ctx: CanvasRenderingContext2D,
    canvas: HTMLCanvasElement,
    kind: string | undefined,
    vertical: boolean,
  ): void {
    const color = (c: WarColorPickerColor) => serializeColor(c, 'rgb');
    for (let x = 0; x < canvas.width; x += 8)
      for (let y = 0; y < canvas.height; y += 8) {
        ctx.fillStyle = color({
          h: 0,
          s: 0,
          v: (x / 8 + y / 8) % 2 ? 75 : 95,
        });
        ctx.fillRect(x, y, 8, 8);
      }
    if (kind === 'hue' || kind === 'alpha' || kind === 'value') {
      const gradient = ctx.createLinearGradient(
        0,
        0,
        vertical ? 0 : canvas.width,
        vertical ? canvas.height : 0,
      );
      if (kind === 'value') {
        gradient.addColorStop(0, color({ h: 0, s: 0, v: 0 }));
        gradient.addColorStop(1, color({ ...this.color, v: 100, a: 1 }));
      } else if (kind === 'hue')
        for (let i = 0; i <= 6; i++)
          gradient.addColorStop(i / 6, color({ h: i * 60, s: 100, v: 100 }));
      else {
        gradient.addColorStop(0, color({ ...this.color, a: 0 }));
        gradient.addColorStop(1, color({ ...this.color, a: 1 }));
      }
      ctx.fillStyle = gradient;
    } else
      ctx.fillStyle = color(
        kind === 'swatch' && this.confirming && this.baseline
          ? this.baseline
          : this.color,
      );
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
}
