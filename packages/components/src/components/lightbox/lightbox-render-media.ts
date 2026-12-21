import { html, nothing } from 'lit';
import { safeUrl, type WarLightboxItem } from './lightbox-model.js';
import type { LightboxHost } from './lightbox-host.js';

/** Renders the map embed or its load-on-click placeholder. */
export function renderMap(host: LightboxHost, item: WarLightboxItem): unknown {
  const alt = item.alt ?? item.title ?? '';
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

/** Renders the keyboard-navigable panorama viewer. */
export function renderPanorama(
  host: LightboxHost,
  item: WarLightboxItem,
  index: number,
): unknown {
  const src = host.source(index);
  const alt = item.alt ?? item.title ?? '';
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
}

/** Renders the before/after comparison slider. */
export function renderCompare(
  host: LightboxHost,
  item: WarLightboxItem,
  index: number,
): unknown {
  const src = host.source(index);
  const alt = item.alt ?? item.title ?? '';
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
}

/** Renders an image slide with zoom source and placeholder. */
export function renderImage(
  host: LightboxHost,
  item: WarLightboxItem,
  index: number,
): unknown {
  const src = host.source(index);
  const alt = item.alt ?? item.title ?? '';
  const crossorigin = host.crossOrigin || nothing;
  const error = () => void host.onMediaError(index);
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

/** Renders a video slide. */
export function renderVideo(
  host: LightboxHost,
  item: WarLightboxItem,
  index: number,
): unknown {
  const src = host.source(index);
  const crossorigin = host.crossOrigin || nothing;
  const error = () => void host.onMediaError(index);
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
    style=${host.lockPlayer && host.view.zoom > 1 ? 'pointer-events:none' : ''}
    @error=${error}
    @loadeddata=${() => host.onMediaLoad(index)}
  ></video>`;
}

/** Renders an audio slide with optional cover art. */
export function renderAudio(
  host: LightboxHost,
  item: WarLightboxItem,
  index: number,
): unknown {
  const src = host.source(index);
  const alt = item.alt ?? item.title ?? '';
  const error = () => void host.onMediaError(index);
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
}

/** Renders an iframe or embedded document slide. */
export function renderFrame(
  host: LightboxHost,
  item: WarLightboxItem,
  index: number,
): unknown {
  const src = host.source(index);
  const alt = item.alt ?? item.title ?? '';
  const type = host.typeOf(item);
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
}
