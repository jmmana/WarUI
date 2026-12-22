import { html, nothing } from 'lit';
import 'lit/directives/style-map.js';
import {
  buildImageStyle,
  computeStageClip,
  renderHeatRegions,
  renderImagePlaceholder,
  renderSliderDivider,
  renderStageLayers,
} from './image-comparer-parts.js';
import { getImageComparerHost } from './image-comparer-host.js';
import { ImageComparerBaseInput } from './image-comparer-base-input.js';
import { hasFeatureFailed } from '../../base/feature-failure.js';
import { renderPlainPanels } from './image-comparer-failed-panels.js';

/** Panels, stage, buttons and template of the image comparer.
 *
 * @csspart stage - Area holding both images.
 * @csspart divider - The line between the images.
 * @csspart handle - The knob on the divider.
 * @csspart before - First image.
 * @csspart after - Second image.
 * @csspart label - Before and after labels.
 */
export abstract class ImageComparerBaseRender extends ImageComparerBaseInput {
  private renderPanels() {
    const host = getImageComparerHost(this);
    const align = host.alignment;
    return html`
      ${
        align
          ? html`<div part="alignment" role="status">
              ${this.text('comparerAligned', { confidence: Math.round(align.confidence * 100) })}
              <button type="button" @click=${() => this.undoAlign()}>
                Undo
              </button>
            </div>`
          : nothing
      }
      ${this.renderFeature('analysis')} ${this.renderFeature('panels')}
    `;
  }


  private picture(src: string, srcset: string, alt: string, part: string) {
    const host = getImageComparerHost(this);
    const tiles =
      part === 'before'
        ? host.beforeTiles
        : part === 'after'
          ? host.afterTiles
          : null;
    if (tiles) return this.renderFeature('tiles', part);
    const shown = host.broken[src] ? host.fallback : src;
    const waiting = !host.loaded[src];
    const holder =
      (part === 'before' ? host.beforePlaceholder : host.afterPlaceholder) ||
      host.placeholder;
    if (
      !shown &&
      holder &&
      !host.broken[src] &&
      (part === 'before' || part === 'after')
    )
      return renderImagePlaceholder(holder, this.text('kitLoading'));
    if (!shown)
      return html`<p part="broken" role="alert">
        <slot name="broken">${this.text('comparerBroken')}</slot>
      </p>`;
    const style = buildImageStyle(host, part, waiting && !!holder, !!holder);
    if (host.video)
      return html`<video
        part=${part}
        src=${shown}
        aria-label=${alt}
        style=${style}
        autoplay
        loop
        muted
        playsinline
      ></video>`;
    return html`${
        waiting && holder
          ? renderImagePlaceholder(holder, this.text('kitLoading'))
          : nothing
      }${this.renderPictureImage(src, srcset, alt, part, shown, style)}`;
  }

  /** The image element with its source set, lazy loading and error handling. */
  private renderPictureImage(
    src: string,
    srcset: string,
    alt: string,
    part: string,
    shown: string,
    style: ReturnType<typeof buildImageStyle>,
  ) {
    const host = getImageComparerHost(this);
    return html`<img
        part=${part}
        src=${shown}
        @load=${() => {
          host.loaded = { ...host.loaded, [src]: true };
          this.send('load', { side: part, loading: this.loadState });
        }}
        srcset=${srcset || nothing}
        alt=${alt}
        loading=${host.lazy ? 'lazy' : 'eager'}
        style=${style}
        @error=${() => {
          host.broken = { ...host.broken, [src]: true };
          this.send('error', { message: src });
        }}
      />`;
  }

  private renderStage() {
    const host = getImageComparerHost(this);
    const layer = (side: 'before' | 'after') =>
      this.picture(
        host[`${side}Src`],
        side === 'before' ? host.beforeSrcset : host.afterSrcset,
        host.name(side),
        side,
      );
    const tag = (side: 'before' | 'after', place: string) =>
      html`<span class="tag ${place}" part="label">${host.name(side)}</span>`;
    const clip = computeStageClip(host);
    const slider = host.mode === 'slider';
    return html`<div
      class="stage ${host.mode === 'side' ? 'side' : ''}"
      part="stage"
      data-orientation=${host.orientation}
      role=${slider ? 'group' : 'img'}
      aria-label=${`${this.label || this.text('comparerLabel')}: ${host.name('before')}, ${host.name('after')}`}
      tabindex=${slider ? -1 : 0}
      style=${host.ratio ? `aspect-ratio:${host.ratio}` : nothing}
      @keydown=${host.key}
      @pointerdown=${(e: PointerEvent) => host.down(e)}
      @pointermove=${(e: PointerEvent) => host.move(e)}
      @pointerup=${() => host.up()}
      @pointercancel=${() => host.up()}
    >
      ${renderStageLayers(host, layer, tag, clip)}
      ${this.renderFeature('overlays', 'dividers')}
      ${
        host.diffSource?.image && host.mode === 'difference'
          ? html`<img
              class="layer"
              part="diff"
              src=${host.diffSource.image}
              alt=${this.text('comparerDiffImage')}
              style="object-fit:fill;mix-blend-mode:normal"
            />`
          : nothing
      }
      ${this.renderFeature('analysis', 'changes')} ${renderHeatRegions(host)}
      ${slider ? renderSliderDivider(host, this.text('comparerDivider')) : nothing}
      ${this.renderFeature('overlays')}
      <slot name="overlay"></slot>
    </div>`;
  }

  private button(name: string) {
    const host = getImageComparerHost(this);
    const actions: Record<string, [string, () => unknown]> = {
      'zoom-in': [
        'comparerZoomIn',
        () => this.setView({ zoom: host.view.zoom * 1.5 }),
      ],
      'zoom-out': [
        'comparerZoomOut',
        () => this.setView({ zoom: host.view.zoom / 1.5 }),
      ],
      reset: ['comparerReset', () => this.reset()],
      back: ['comparerBack', () => this.back()],
      swap: ['comparerSwap', () => (host.swapped = !host.swapped)],
      flip: ['comparerFlip', () => this.setView({ flip: !host.view.flip })],
      toggle: ['comparerToggle', () => (host.other = !host.other)],
      play: [
        host.autoplay ? 'comparerPause' : 'comparerPlay',
        () => (host.autoplay = !host.autoplay),
      ],
      fullscreen: ['comparerFullscreen', () => this.toggleFullscreen()],
      previous: ['comparerPrevious', () => this.go(host.index - 1)],
      next: ['comparerNext', () => this.go(host.index + 1)],
    };
    const action = actions[name];
    return action
      ? html`<button
          type="button"
          data-tool=${name}
          @click=${() => void action[1]()}
        >
          ${this.text(action[0])}
        </button>`
      : html`<slot name=${`tool-${name}`}></slot>`;
  }


  /** Renders the comparison stage, or a status when an image is missing. @exception default-path */
  override render() {
    const host = getImageComparerHost(this);
    const status = this.renderStatus(!host.beforeSrc && !host.afterSrc);
    if (status) return this.kit(status);
    const inner = html`
      ${this.label ? html`<span part="title">${this.isolate(this.label)}</span>` : nothing}
      ${
        host.hint && !host.hintGone
          ? html`<p part="hint" role="note">
              <slot name="hint">${this.text('comparerHint')}</slot>
            </p>`
          : nothing
      }
      ${this.renderStage()}
      ${host.showValue ? html`<output part="value">${host.valueText()}</output>` : nothing}
      ${this.distance === null ? nothing : html`<output part="distance">${this.text('comparerDistance', { pixels: this.format(this.distance) })}</output>`}
      ${
        host.caption || host.credit
          ? html`<div part="caption">
              ${this.isolate(host.caption)} <small>${host.credit}</small>
            </div>`
          : nothing
      }
      ${this.renderResult()}
      ${
        host.tools
          ? html`<div
              class="bar"
              part="toolbar"
              role="toolbar"
              aria-label=${this.label || this.text('comparerLabel')}
            >
              ${host.tools.split(/\s+/).map((name) => this.button(name))}
            </div>`
          : nothing
      }
      ${(host.review || host.thumbnails) && hasFeatureFailed(this, 'panels')
        ? renderPlainPanels(host)
        : [
            this.renderFeature('panels', 'review'),
            this.renderFeature('panels', 'thumbs'),
          ]}
      ${this.renderPanels()}
      ${this.renderExtras()}
    `;
    return this.kit(host.open ? this.renderLightbox(inner) : inner);
  }

  /** The outcome of the last comparison: pass or fail, score and regions. */
  private renderResult() {
    const host = getImageComparerHost(this);
    return host.result
      ? html`<div part="result" role="status">
          <strong
            >${this.text(host.result.passed ? 'comparerPass' : 'comparerFail')}</strong
          >
          ${this.text('comparerScore', { score: this.format(host.result.score) })},
          ${this.text('comparerRegions', { count: host.result.regions.length })}
        </div>`
      : nothing;
  }

  /** Wraps the content in the modal lightbox that closes on Escape. */
  private renderLightbox(inner: unknown) {
    return html`<div
      class="frame"
      part="lightbox"
      role="dialog"
      aria-modal="true"
      aria-label=${this.label || this.text('comparerLabel')}
      @keydown=${(e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          e.stopPropagation();
          this.closeLightbox();
        }
      }}
    >
      <button type="button" part="close" @click=${() => this.closeLightbox()}>
        ${this.text('comparerClose')}
      </button>
      ${inner}
    </div>`;
  }
}
