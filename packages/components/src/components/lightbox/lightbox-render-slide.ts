import { html, nothing, type TemplateResult } from 'lit';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';
import { safeUrl, type WarLightboxItem } from './lightbox-model.js';
import { sanitize } from './lightbox-constants.js';
import {
  renderAudio,
  renderCompare,
  renderFrame,
  renderImage,
  renderMap,
  renderPanorama,
  renderVideo,
} from './lightbox-render-media.js';
import type { LightboxHost } from './lightbox-host.js';

/** Executes thumb for WarLightbox. */
export function thumb(host: LightboxHost, item: WarLightboxItem): string {
  if (host.thumbSource) return safeUrl(host.thumbSource(item));
  const type = host.typeOf(item);
  return safeUrl(
    item.thumb ??
      item.poster ??
      item.cover ??
      (type === 'image' ? item.src : ''),
  );
}

/** Executes renderFallback for WarLightbox. */
export function renderFallback(
  host: LightboxHost,
  item: WarLightboxItem,
  index: number,
) {
  const url = host.source(index);
  return html`<div class="fallback" role="alert">
    <p>${host.fallback || host.text('lightboxFailed')}</p>
    <button type="button" @click=${() => host.retry()}>
      ${host.text('lightboxRetry')}
    </button>
    ${
      url && !url.startsWith('data:')
        ? html`<a class="button" href=${url} target="_blank" rel="noopener"
            >${item.title ?? host.text('lightboxOriginal')}</a
          >`
        : nothing
    }
  </div>`;
}

/** Executes renderMedia for WarLightbox. */
export function renderMedia(
  host: LightboxHost,
  item: WarLightboxItem,
  index: number,
): unknown {
  const type = host.typeOf(item);
  const template =
    host.templates?.[type] ?? (type === 'image' ? host.lazyTemplate : null);
  if (template) {
    try {
      return template(item, index);
    } catch (error) {
      host.fail(error);
      return nothing;
    }
  }
  if (host.failed.has(index)) return host.renderFallback(item, index);
  const src = host.source(index);
  if (type === 'html')
    return html`<div class="html" part="media">
      ${
        item.html !== undefined
          ? unsafeHTML(sanitize(item.html, host.ownerDocument))
          : html`<slot name="slide"></slot>`
      }
    </div>`;
  if (type === 'map') return renderMap(host, item);
  if (type === 'document' && Array.isArray(item.pages)) {
    const pages = item.pages as readonly string[];
    return html`<div class="page" part="media">${pages[host.page - 1]}</div>`;
  }
  if (!src) return host.renderFallback(item, index);
  if (type === 'video') return renderVideo(host, item, index);
  if (type === 'audio') return renderAudio(host, item, index);
  if (type === 'iframe' || type === 'document')
    return renderFrame(host, item, index);
  if (type === 'panorama') return renderPanorama(host, item, index);
  if (type === 'compare') return renderCompare(host, item, index);
  return renderImage(host, item, index);
}

/** Executes renderSlide for WarLightbox. */
export function renderSlide(host: LightboxHost, index: number): TemplateResult {
  const item = host.slides[index]!;
  const view = host.view;
  const transform = `translate(${view.x}px, ${view.y}px) scale(${view.zoom * (view.flipX ? -1 : 1)}, ${view.zoom * (view.flipY ? -1 : 1)}) rotate(${view.rotation}deg)`;
  const animate = host.motion !== 'reduce' && !host.drag;
  return html`<div
    class="slide"
    data-transition=${host.transition}
    role="group"
    aria-roledescription="slide"
    aria-label=${`${host.name(index)}, ${index + 1}/${host.slides.length}`}
    aria-posinset=${index + 1}
    aria-setsize=${host.slides.length}
    style=${`--slide-from:${host.direction_ * 2}rem`}
  >
    <div
      class=${host.canZoom ? 'view zoomable' : 'view'}
      ?data-animate=${animate}
      style=${`transform:${transform}`}
    >
      ${host.renderMedia(item, index)}
      ${(item.hotspots ?? []).map(
        (spot) =>
          html`<button
            type="button"
            class="hotspot"
            part="hotspot"
            style=${`left:${spot.x}%;top:${spot.y}%`}
            aria-label=${spot.label}
            @click=${() => {
              host.popup = `${spot.label}: ${spot.text ?? ''}`;
              host.send('hotspot-click', { hotspot: spot, index });
              host.requestUpdate();
            }}
          >
            +
          </button>`,
      )}
    </div>
  </div>`;
}
