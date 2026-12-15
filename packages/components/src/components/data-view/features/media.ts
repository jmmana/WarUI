/* eslint-disable */
// @ts-nocheck
import { html, nothing } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import type { WarDataViewTemplateResult } from '../types.js';
import { styleMap } from 'lit/directives/style-map.js';
import type { WarDataViewItem, WarDataViewKey, WarDataViewGroupContext } from '../types.js';
import { dataViewFeatures as F } from '../features.js';

export function render(host: any,  item: WarDataViewItem, ): WarDataViewTemplateResult | typeof nothing {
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
        host.emit('image-load', detail);
      }}
      @error=${(event: Event) => {
        const image = event.target as HTMLImageElement;
        const box = image.parentElement!;
        const fallback = box.dataset.state === 'fallback';
        if (box.dataset.state === 'error') return;
        const detail = { item, src: image.currentSrc || src, fallback };
        host.imageError?.(detail);
        host.emit('image-error', detail);
        if (!fallback && host.mediaFallbackSrc) {
          box.dataset.state = 'fallback';
          image.setAttribute('src', host.mediaFallbackSrc);
        } else box.dataset.state = 'error';
      }}
    />
    ${
      host.mediaPlaceholderTemplate
        ? html`<div part="placeholder" aria-hidden="true">
            ${host.safeTemplate(() => host.mediaPlaceholderTemplate!(item))}
          </div>`
        : nothing
    }
    ${
      host.mediaFallbackTemplate
        ? html`<div part="fallback">
            ${host.safeTemplate(() => host.mediaFallbackTemplate!(item))}
          </div>`
        : nothing
    }
  </div>`;
}

function display(value: unknown): string {
  return typeof value === 'string' ||
    typeof value === 'number' ||
    typeof value === 'boolean'
    ? String(value)
    : '';
}
