import { html, nothing, type TemplateResult } from 'lit';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';
import { safeUrl, type WarLightboxItem } from './lightbox-model.js';
import { sanitize } from './lightbox-constants.js';
import type { LightboxHost } from './lightbox-host.js';
import type { WarLightbox } from './war-lightbox.js';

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
export function renderFallback(host: LightboxHost, item: WarLightboxItem, index: number) {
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
export function renderMedia(host: LightboxHost, item: WarLightboxItem, index: number): unknown {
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
  const alt = item.alt ?? item.title ?? '';
  const crossorigin = host.crossOrigin || nothing;
  const error = () => void host.onMediaError(index);
  if (type === 'html')
    return html`<div class="html" part="media">
      ${
        item.html !== undefined
          ? unsafeHTML(sanitize(item.html, host.ownerDocument))
          : html`<slot name="slide"></slot>`
      }
    </div>`;
  if (type === 'map') {
    const lat = Number(item.lat);
    const lng = Number(item.lng);
    const box = [lng - 0.01, lat - 0.006, lng + 0.01, lat + 0.006].join();
    return host.mapLoaded
      ? html`<iframe
          part="media"
          title=${alt || `${lat}, ${lng}`}
          sandbox="allow-scripts allow-same-origin"
          referrerpolicy="no-referrer"
          src=${`https://www.openstreetmap.org/export/embed.html?bbox=${box}&marker=${lat},${lng}`}
        ></iframe>`
      : html`<div class="fallback">
          <p>📍 ${alt} (${lat}, ${lng})</p>
          <button
            type="button"
            @click=${() => {
              host.mapLoaded = true;
              host.requestUpdate();
            }}
          >
            ${host.text('lightboxLoadMap')}
          </button>
        </div>`;
  }
  if (type === 'document' && Array.isArray(item.pages)) {
    const pages = item.pages as readonly string[];
    return html`<div class="page" part="media">${pages[host.page - 1]}</div>`;
  }
  if (!src) return host.renderFallback(item, index);
  if (type === 'video')
    return html`<video
      class="media"
      part="media"
      controls
      playsinline
      ?autoplay=${host.autoplay && !host.playing}
      .muted=${host.autoplay}
      crossorigin=${crossorigin}
      poster=${safeUrl(item.poster) || nothing}
      src=${src}
      style=${
        host.lockPlayer && host.view.zoom > 1 ? 'pointer-events:none' : ''
      }
      @error=${error}
      @loadeddata=${() => host.onMediaLoad(index)}
    ></video>`;
  if (type === 'audio')
    return html`<div>
      ${
        item.cover
          ? html`<img src=${safeUrl(item.cover)} alt=${alt} width="200" />`
          : nothing
      }
      <audio
        class="media"
        part="media"
        controls
        src=${src}
        aria-label=${alt || nothing}
        @error=${error}
      ></audio>
    </div>`;
  if (type === 'iframe' || type === 'document')
    return html`<iframe
      part="media"
      title=${alt || host.name(index)}
      sandbox=${
        type === 'document'
          ? nothing
          : (item.sandbox ?? 'allow-scripts allow-popups')
      }
      style=${`--ratio:${item.aspectRatio ?? '16 / 9'}`}
      src=${type === 'document' ? `${src}#page=${host.page}` : src}
    ></iframe>`;
  if (type === 'panorama')
    return html`<div
      class="panorama"
      part="media"
      role="img"
      tabindex="0"
      aria-label=${alt}
      data-offset="0"
      style=${`background-image:url("${src}")`}
      @keydown=${(e: KeyboardEvent) => {
        const node = e.target as HTMLElement;
        const step = { '+': 25, '=': 25, '-': -25 }[e.key];
        if (step) {
          e.stopPropagation();
          const size = Number(node.dataset['zoom'] ?? 100) + step;
          node.dataset['zoom'] = String(Math.min(300, Math.max(100, size)));
          node.style.backgroundSize = `auto ${node.dataset['zoom']}%`;
          return;
        }
        if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
        e.stopPropagation();
        const offset =
          Number(node.dataset['offset']) + (e.key === 'ArrowLeft' ? 40 : -40);
        node.dataset['offset'] = String(offset);
        node.style.backgroundPositionX = `${offset}px`;
      }}
    ></div>`;
  if (type === 'compare')
    return html`<div class="compare">
      <img class="media" src=${src} alt=${alt} />
      <img
        class="media"
        src=${safeUrl(item.before)}
        alt=""
        style=${`clip-path:inset(0 ${100 - host.reveal}% 0 0)`}
      />
      <input
        type="range"
        min="0"
        max="100"
        aria-label=${host.text('lightboxReveal')}
        .value=${String(host.reveal)}
        @input=${(e: Event) => {
          host.reveal = Number((e.target as HTMLInputElement).value);
          host.requestUpdate();
        }}
      />
    </div>`;
  const zoomSrc =
    host.view.zoom > 1.5 && item.zoomSrc ? safeUrl(item.zoomSrc) : '';
  const placeholder =
    item.placeholder && !host.loaded.has(index)
      ? `background:url("${safeUrl(item.placeholder)}") center/contain no-repeat`
      : '';
  return html`<img
    class="media"
    part="media"
    src=${zoomSrc || src}
    srcset=${!zoomSrc && item.srcset ? item.srcset : nothing}
    sizes=${item.srcset ? (item.sizes ?? '100vw') : nothing}
    alt=${alt}
    loading=${host.lazy ? 'lazy' : 'eager'}
    crossorigin=${crossorigin}
    draggable="false"
    style=${placeholder}
    @error=${error}
    @load=${() => host.onMediaLoad(index)}
  />`;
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
