import type { WarDataView } from "../war-data-view.js";
import { css, html, nothing } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import type { WarDataViewTemplateResult } from '../types.js';
import type { WarDataViewItem } from '../types.js';
import type { DataViewHost } from '../data-view-host.js';

/** The media box of an item; only this feature draws it. */
export const styles = css`
  .media {
    position: relative;
    overflow: hidden;
    width: 100%;
    background: var(
      --war-data-view-media-placeholder,
      var(--war-color-surface-muted)
    );
    aspect-ratio: var(--war-data-view-media-ratio, auto);
  }
  .media img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: var(--war-data-view-media-fit, cover);
    object-position: var(--war-data-view-media-position, 50% 50%);
  }
  .media[data-state='loaded'] [part='placeholder'],
  .media:not([data-state='error']) [part='fallback'] {
    display: none;
  }
  .media [part='placeholder'],
  .media [part='fallback'] {
    position: absolute;
    inset: 0;
  }
  .media img {
    transition: opacity 200ms ease;
  }
  @media (prefers-reduced-motion: reduce) {
    .media img {
      transition: none;
    }
  }
  .media[data-state='error'] img {
    visibility: hidden;
  }
`;

export function render(host: WarDataView,  item: WarDataViewItem, ): WarDataViewTemplateResult | typeof nothing {
  if (
    !host.mediaField ||
    (host.layout === 'masonry' && !host.forceMediaRatio)
  )
    return nothing;
  const alt = host.mediaAltField ? display(item[host.mediaAltField]) : '';
  const src = display(item[host.mediaField]);
  const deferred =
    host.mediaLazy &&
    typeof IntersectionObserver !== 'undefined' &&
    !host.mediaLoaded.has(src);
  return applyRenderOfRenderLate(deferred, src, alt, host, item);
}

/** Applies render of render late for render. */
function applyRenderOfRenderLate(deferred: boolean, src: string, alt: string, host: WarDataView, item: WarDataViewItem) {
  return html`<div class="media" part="media">
    <img
      src=${ifDefined(deferred ? undefined : src)}
      data-src=${src}
      alt=${alt}
      loading=${host.mediaLazy ? 'lazy' : 'eager'}
      @load=${(event: Event) => {
      const box = (event.target as HTMLElement).parentElement!;
      if (box.dataset.state !== 'fallback') box.dataset.state = 'loaded';
      const detail = { item, src };
      host.imageLoad?.(detail);
      emit(host, 'image-load', detail);
    } }
      @error=${(event: Event) => {
      const image = event.target as HTMLImageElement;
      const box = image.parentElement!;
      const fallback = box.dataset.state === 'fallback';
      if (box.dataset.state === 'error') return;
      const detail = { item, src: image.currentSrc || src, fallback };
      host.imageError?.(detail);
      emit(host, 'image-error', detail);
      if (!fallback && host.mediaFallbackSrc) {
        box.dataset.state = 'fallback';
        image.setAttribute('src', host.mediaFallbackSrc);
      } else box.dataset.state = 'error';
    } }
    />
    ${host.mediaPlaceholderTemplate
      ? html`<div part="placeholder" aria-hidden="true">
            ${host.safeTemplate(() => host.mediaPlaceholderTemplate!(item))}
          </div>`
      : nothing}
    ${host.mediaFallbackTemplate
      ? html`<div part="fallback">
            ${host.safeTemplate(() => host.mediaFallbackTemplate!(item))}
          </div>`
      : nothing}
  </div>`;
}

function display(value: unknown): string {
  return typeof value === 'string' ||
    typeof value === 'number' ||
    typeof value === 'boolean'
    ? String(value)
    : '';
}

function emit(host: WarDataView, name: string, detail: unknown): void {
  host.dispatchEvent(
    new CustomEvent(`war-${name}`, { detail, bubbles: true, composed: true }),
  );
}

/** Loads each lazy image as it comes into view. */
export function setMediaObserver(host: DataViewHost): void {
  if (!host.mediaLazy || typeof IntersectionObserver === 'undefined') return;
  if (host.mediaObserverMargin !== host.mediaRootMargin) {
    host.mediaObserver?.disconnect();
    host.mediaObserver = undefined;
  }
  host.mediaObserver ??= new IntersectionObserver(
    (entries) => {
      let isChanged = false;
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const image = entry.target as HTMLImageElement;
        host.mediaObserver?.unobserve(image);
        const src = image.dataset.src ?? '';
        host.mediaLoaded.add(src);
        for (const [key, item] of host.keyed)
          if (display(item[host.mediaField ?? '']) === src)
            host.rowCache.delete(key);
        isChanged = true;
      }
      if (isChanged) host.requestUpdate();
    },
    { rootMargin: host.mediaRootMargin },
  );
  host.mediaObserverMargin = host.mediaRootMargin;
  for (const image of host.renderRoot.querySelectorAll<HTMLImageElement>(
    '.media img[data-src]:not([src])',
  ))
    host.mediaObserver.observe(image);
}
