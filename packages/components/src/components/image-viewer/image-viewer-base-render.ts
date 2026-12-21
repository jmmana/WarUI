import { html, nothing } from 'lit';
import { getImageViewerHost } from './image-viewer-host.js';
import { ImageViewerBaseInput } from './image-viewer-base-input.js';

/** Template of the image viewer; the toolbar and stage render in the lazy `stage` feature.
 *
 * @csspart stage - Area around the image.
 * @csspart image - The shown image.
 * @csspart toolbar - Tool buttons.
 * @csspart caption - Caption text.
 * @csspart thumbs - Thumbnail strip.
 */
export abstract class ImageViewerBaseRender extends ImageViewerBaseInput {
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
      ${host.toolbar === 'top' ? this.renderFeature('stage', 'bar') : nothing}
      ${
        host.grid
          ? this.renderFeature('overlays', 'grid')
          : this.renderFeature('stage', 'stage', item)
      }
      ${
        item.caption
          ? html`<div part="caption">
              ${this.isolate(item.caption)}
              ${item.credit ? html`<small>${item.credit}</small>` : nothing}
            </div>`
          : nothing
      }
      ${host.toolbar === 'bottom' ? this.renderFeature('stage', 'bar') : nothing}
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
