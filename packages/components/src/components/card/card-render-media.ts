import { html, nothing } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { enumOr } from '../../base/variants.js';
import { OBJECT_FITS, cssLength, objectPositionOf, safeSrcset } from './card-layout.js';
import type { CardHost } from './card-host.js';
import type { CardStateScope } from './card-render-state.js';
import { getMediaItem } from './card-media-render.js';

/** Media block of the card. */
export function createCardMediaScope(host: CardHost, scope: CardStateScope) {
  const { loading, mediaUrl, generated, hasMedia, replacement, mediaHidden, ratio, overlay } = scope;
  const fit = enumOr(host.objectFit, OBJECT_FITS, '');
  const position = objectPositionOf(host.objectPosition);
  const mediaWidth = cssLength(host.mediaWidth);
  const mediaStyle = [
    ratio && `--war-card-media-ratio:${ratio}`,
    fit && `--_fit:${fit}`,
    position && `--_position:${position}`,
    mediaWidth && `--_media-w:${mediaWidth}`,
  ]
    .filter(Boolean)
    .join(';');
  const ready =
    !host.lazyMedia ||
    host.printing ||
    typeof IntersectionObserver !== 'function' ||
    host.mediaReady;
  const pending = generated && !replacement && host.mediaState === 'idle';
  const mediaName = !host.mediaDecorative && !loading ? host.mediaLabel : '';
  const mediaTemplate =
    !mediaHidden && (hasMedia || (loading && ratio) || replacement)
      ? html`<div
          part="media"
          style=${ifDefined(mediaStyle || undefined)}
          data-state=${host.mediaState}
          ?data-generated=${generated && !replacement && !loading}
          aria-busy=${ifDefined(pending && !loading ? 'true' : undefined)}
          aria-hidden=${ifDefined(
            host.mediaDecorative || loading ? 'true' : undefined,
          )}
          role=${ifDefined(mediaName && !replacement ? 'group' : undefined)}
          aria-label=${ifDefined(
            mediaName && !replacement ? mediaName : undefined,
          )}
        >
          ${
            applyBuildCardMedia(loading, replacement, generated, host, mediaUrl, ready)
          }
          ${overlay}
        </div>`
      : nothing;

  return { fit, position, mediaWidth, mediaStyle, ready, pending, mediaName, mediaTemplate };
}

/** Values computed by the media stage of the card render. */
export type CardMediaScope = ReturnType<typeof createCardMediaScope>;

/** Applies build card media for buildCardMediaScope. */
function applyBuildCardMedia(loading: boolean, replacement: boolean, generated: boolean, host: CardHost, mediaUrl: string | undefined, ready: boolean) {
  return loading
    ? html`<div class="bar block" part="skeleton"></div>`
    : replacement
      ? html`<slot name="media-replacement"></slot>`
      : generated
        ? html`${getMediaItem(host, 
          mediaUrl as string,
          ready,
          safeSrcset(host.mediaSrcset),
          host.mediaKind === 'video'
            ? host.mediaAlt
            : host.mediaDecorative
              ? ''
              : host.mediaAlt
        )}
                      <div
                        part="media-placeholder"
                        ?data-pending=${host.mediaState === 'idle'}
                      >
                        ${host.mediaState === 'idle'
            ? html`<span class="sr-only"
                                >${host.i18n.message('cardMediaLoading')}</span
                              >`
            : host.mediaState === 'error'
              ? html`<span class="sr-only"
                                  >${host.i18n.message('cardMediaFailed')}</span
                                >`
              : nothing}
                      </div>`
        : html`<slot name="media"></slot>`;
}
