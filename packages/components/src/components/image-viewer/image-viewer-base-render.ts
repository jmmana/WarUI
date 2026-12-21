import { html, nothing } from 'lit';
import type { WarImageViewerItem } from './image-viewer-types.js';
import { styleMap } from 'lit/directives/style-map.js';
import { getImageViewerHost } from './image-viewer-host.js';
import { ImageViewerBaseInput } from './image-viewer-base-input.js';

/** Toolbar, stage, panels and template of the image viewer.
 *
 * @csspart stage - Area around the image.
 * @csspart image - The shown image.
 * @csspart toolbar - Tool buttons.
 * @csspart caption - Caption text.
 * @csspart thumbs - Thumbnail strip.
 */
export abstract class ImageViewerBaseRender extends ImageViewerBaseInput {
  private button(name: string) {
    const host = getImageViewerHost(this);
    const actions: Record<string, [string, () => unknown]> = {
      previous: ['viewerPrevious', () => this.previous()],
      next: ['viewerNext', () => this.next()],
      'zoom-in': ['viewerZoomIn', () => this.zoomBy(1)],
      'zoom-out': ['viewerZoomOut', () => this.zoomBy(-1)],
      fit: ['viewerFit', () => this.reset()],
      actual: ['viewerActual', () => (host.fit = 'none')],
      rotate: ['viewerRotate', () => this.rotate()],
      flip: ['viewerFlip', () => this.flip()],
      thumbs: ['viewerThumbs', () => (host.thumbnails = !host.thumbnails)],
      grid: ['viewerGrid', () => (host.grid = !host.grid)],
      play: [
        host.playing ? 'viewerPause' : 'viewerPlay',
        () => (host.playing = !host.playing),
      ],
      fullscreen: ['viewerFullscreen', () => this.toggleFullscreen()],
      download: ['viewerDownload', () => this.download()],
      print: ['viewerPrint', () => this.print()],
      share: ['viewerShare', () => this.share()],
      info: ['viewerInfo', () => (host.info = !host.info)],
      keys: ['viewerKeys', () => (this.showKeymap = !this.showKeymap)],
      close: ['viewerClose', () => (host.open = false)],
    };
    const action = actions[name];
    if (!action) return html`<slot name=${`tool-${name}`}></slot>`;
    const permission =
      host.permissions?.[name as 'download' | 'print' | 'share'];
    const off =
      (host.protect || permission === false) &&
      ['download', 'print', 'share'].includes(name);
    return html`<button
      type="button"
      data-tool=${name}
      ?disabled=${off}
      aria-describedby=${off ? 'permission-note' : nothing}
      @click=${() => void action[1]()}
    >
      ${this.text(action[0])}
    </button>`;
  }


  private renderBar() {
    const host = getImageViewerHost(this);
    return html`<div
      class="bar"
      part="toolbar"
      role="toolbar"
      aria-label=${this.label || this.text('viewerLabel')}
    >
      ${host.tools.split(/\s+/).map((name) => this.button(name))}
      <span part="counter"
        >${this.format(host.index + 1)} /
        ${this.format(this.shown.length)}</span
      >
    </div>`;
  }


  private setMenu(value: { x: number; y: number } | null): void {
    const host = getImageViewerHost(this);
    host.menu = value;
  }


  private renderStage(item: WarImageViewerItem) {
    const host = getImageViewerHost(this);
    const src = host.broken[item.src] ? item.fallback : item.src;
    return html`<div
      class="stage"
      part="stage"
      role="group"
      tabindex="0"
      aria-label=${`${this.label || this.text('viewerLabel')}. ${this.text(
        'viewerPosition',
        {
          index: host.index + 1,
          count: this.shown.length,
          name: item.alt ?? '',
        },
      )}`}
      aria-busy=${!host.ready}
      style=${styleMap({
        background: host.background || undefined,
        aspectRatio: host.ratio || undefined,
        blockSize: host.ratio ? 'auto' : undefined,
      })}
      @keydown=${host.key}
      @wheel=${(event: WheelEvent) => {
        event.preventDefault();
        this.zoomBy(event.deltaY < 0 ? 1 : -1);
      }}
      @dblclick=${() => (host.zoom > 1 ? this.reset() : this.setView({ zoom: 2 }))}
      @pointerdown=${(e: PointerEvent) => host.down(e)}
      @pointermove=${(e: PointerEvent) => {
        host.drag(e);
        host.inspect(e);
      }}
      @pointerup=${(e: PointerEvent) => host.pointers.delete(e.pointerId)}
      @pointercancel=${(e: PointerEvent) => host.pointers.delete(e.pointerId)}
      @contextmenu=${(event: MouseEvent) => this.openContextMenu(event)}
    >
      ${host.ambient && src ? html`<img class="ambient" part="ambient" src=${src} alt="" />` : nothing}
      ${this.renderPicture(item, src)}
      ${this.renderPlaceholder(src)}
      ${host.watermark ? html`<span class="mark" part="watermark">${host.watermark}</span>` : nothing}
      <slot name="overlay"></slot>
      ${this.renderFeature('overlays', 'stage')}
    </div>`;
  }

  /** The loading notice shown until the image is ready. */
  private renderPlaceholder(src: string | undefined) {
    const host = getImageViewerHost(this);
    return !host.ready && src
      ? html`<span part="placeholder" role="status"
          >${this.text('kitLoading')}</span
        >`
      : nothing;
  }

  /** Opens the custom context menu at the pointer, or blocks the native one when protected. */
  private openContextMenu(event: MouseEvent): void {
    const host = getImageViewerHost(this);
    if (host.protect) return event.preventDefault();
    if (!host.contextMenu) return;
    event.preventDefault();
    const box = (event.currentTarget as Element).getBoundingClientRect();
    host.menu = {
      x: event.clientX - box.left,
      y: event.clientY - box.top,
    };
  }

  /** The transformed picture: tiles, the image or the broken notice, with its overlays. */
  private renderPicture(item: WarImageViewerItem, src: string | undefined) {
    const host = getImageViewerHost(this);
    const v = host.view;
    return html`<div
      class="picture"
      style=${styleMap({
        transform: `translate(${v.x}px, ${v.y}px) scale(${host.zoom}) rotate(${v.rotation}deg) scale(${v.flipX ? -1 : 1}, ${v.flipY ? -1 : 1})`,
        transition:
          this.motion === 'reduce' || host.pointers.size
            ? 'none'
            : 'transform 0.2s ease-out',
      })}
    >
      ${
        host.tiles
          ? this.renderFeature('tiles')
          : src
            ? this.renderImage(item, src)
            : html`<p role="alert" part="broken">
                <slot name="broken">${this.text('viewerBroken')}</slot>
              </p>`
      }
      ${this.renderFeature('overlays', 'notes')}
      ${this.renderFeature('inspector', 'grid')}
    </div>`;
  }

  /** The image element with its source set, fit and error handling. */
  private renderImage(item: WarImageViewerItem, src: string) {
    const host = getImageViewerHost(this);
    return html`<img
      part="image"
      src=${src}
      srcset=${item.srcset ?? nothing}
      sizes=${item.srcset ? '(min-width: 40rem) 40rem, 100vw' : nothing}
      alt=${item.alt ?? ''}
      draggable="false"
      style=${styleMap({
        objectFit: host.fit,
        imageRendering: host.rendering,
        imageOrientation: host.respectOrientation ? 'from-image' : 'none',
        filter: host.adjust || undefined,
      })}
      @load=${() => (host.ready = true)}
      @error=${() => {
        host.broken = { ...host.broken, [item.src]: true };
        this.send('error', { message: item.src });
      }}
    />`;
  }

  private renderPanels() {
    return html`${this.renderFeature('panels')}${this.renderFeature('inspector')}${this.renderFeature('editor')}`;
  }


  /** Renders the viewer: stage, toolbar, thumbnails and status. @exception default-path */
  override render() {
    const host = getImageViewerHost(this);
    const list = this.shown;
    const status = this.renderStatus(!list.length);
    if (status) return this.kit(status);
    const item = list[host.index]!;
    const ahead = list.slice(host.index + 1, host.index + 1 + host.preload);
    return this.kit(html`
      <slot name="header"></slot>
      ${host.toolbar === 'top' ? this.renderBar() : nothing}
      ${
        host.grid
          ? this.renderFeature('overlays', 'grid')
          : this.renderStage(item)
      }
      ${
        item.caption
          ? html`<div part="caption">
              ${this.isolate(item.caption)}
              ${item.credit ? html`<small>${item.credit}</small>` : nothing}
            </div>`
          : nothing
      }
      ${host.toolbar === 'bottom' ? this.renderBar() : nothing}
      ${this.renderFeature('panels', 'marks')}
      ${this.renderFeature('panels', 'info')}
      ${this.renderFeature('overlays', 'thumbs')}
      <div hidden>
        ${ahead.map((entry) => html`<img data-preload src=${entry.src} alt="" />`)}
      </div>
      ${this.renderPanels()} ${this.renderExtras()}
    `);
  }
}
