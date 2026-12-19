import { html, nothing, type TemplateResult } from 'lit';
import { createTheme } from '@warlockcode/warui-themes';
import { resolveTheme } from '../../base/theme-scope.js';
import { DEFAULT_TOOLBAR } from './lightbox-constants.js';
import type { LightboxHost } from './lightbox-host.js';
import type { WarLightbox } from './war-lightbox.js';

/** Executes render for WarLightbox. */
export function render(host: LightboxHost): TemplateResult {
  const label = host.label || host.text('lightboxLabel');
  const item = host.current;
  const total = host.slides.length;
  const brand = host.brand
    ? (host.constructor as unknown as typeof WarLightbox).createTheme({ color: host.brand }).tokens
    : {};
  const prefersDark =
    host.ownerDocument.defaultView?.matchMedia?.(
      '(prefers-color-scheme: dark)',
    ).matches ?? false;
  const style = [
    ...Object.entries(brand).map(([k, v]) => `${k}:${v}`),
    `--war-lightbox-duration:${host.duration}ms`,
    `--war-lightbox-easing:${host.easing}`,
    `--war-lightbox-fit:${host.fit}`,
    host.backdrop ? `--war-lightbox-backdrop:${host.backdrop}` : '',
    host.backdropOpacity === null
      ? ''
      : `--war-lightbox-backdrop-opacity:${host.backdropOpacity}`,
    host.zIndex === null ? '' : `z-index:${host.zIndex}`,
    host.padding ? `--war-lightbox-padding:${host.padding}` : '',
    `--war-lightbox-ambient-blur:${host.ambientBlur}px`,
    host.thumbSize ? `--war-lightbox-thumb-size:${host.thumbSize}px` : '',
    host.watermarkOpacity === null
      ? ''
      : `--war-lightbox-watermark-opacity:${host.watermarkOpacity}`,
    host.fontScale ? `--war-lightbox-font-scale:${host.fontScale}` : '',
    host.lineHeight ? `--war-lightbox-line-height:${host.lineHeight}` : '',
    host.writingMode !== 'horizontal-tb'
      ? `--war-lightbox-writing-mode:${host.writingMode}`
      : '',
  ]
    .filter(Boolean)
    .join(';');
  const side = host.thumbPosition !== 'bottom';
  const thumbs =
    host.thumbnails && total > 1
      ? host.renderFeature('thumbnails', side)
      : nothing;
  const caption =
    item?.caption && host.captionPosition !== 'hidden'
      ? html`<div
          class="caption"
          part="caption"
          data-position=${host.captionPosition}
        >
          ${
            host.bidi === 'off'
              ? item.caption
              : html`<bdi>${item.caption}</bdi>`
          }
        </div>`
      : nothing;
  const changes = host.changeSummary ? host.describeChanges() : '';
  const pages = item?.pages;
  const pageCount = Array.isArray(pages)
    ? pages.length
    : typeof pages === 'number'
      ? pages
      : 0;
  return html`<dialog
    part="dialog"
    aria-label=${host.getAttribute('aria-label') ?? label}
    aria-describedby="description"
    data-testid=${host.testid ?? nothing}
    data-theme=${resolveTheme(host, host.theme, prefersDark)}
    data-mode=${host.mode}
    data-transition=${host.zoomFromThumb ? 'zoom' : host.transition}
    data-size=${host.size}
    data-density=${host.density}
    data-touch=${host.touchTargets}
    data-motion=${host.motion}
    data-forced=${host.forcedColors}
    data-state=${host.view.zoom > 1 ? 'zoomed' : 'fit'}
    data-tier=${host.narrow && host.responsive ? 'compact' : 'full'}
    ?data-expanded=${host.expanded}
    ?data-autohide=${host.autoHide}
    ?data-printing=${host.printing}
    style=${style}
    @cancel=${(e: Event) => {
      e.preventDefault();
      if (host.closeOnEscape) host.close('keyboard');
    }}
    @keydown=${(e: KeyboardEvent) => host.onKeyDown(e)}
    @click=${(e: MouseEvent) => {
      const target = e.composedPath()[0] as Element;
      // A click on the dialog box itself is a click on the backdrop.
      if (target.tagName === 'DIALOG' && host.closeOnBackdrop)
        host.close('backdrop');
      else if (host.panel === 'menu') {
        host.panel = null;
        host.requestUpdate();
      }
    }}
  >
    ${
      host.nonce
        ? html`<style nonce=${host.nonce}>
            :host {
              --war-lightbox-nonce: 1;
            }
          </style>`
        : nothing
    }
    <div class="frame">
      ${host.renderFeature('minimap', 'ambient')}
      <div class="bar" part="toolbar" role="toolbar" aria-label=${label}>
        ${host.renderIndicator()}
        <strong><bdi>${item?.title ?? ''}</bdi></strong>
        <span class="spacer"></span>
        <slot name="tooltip"></slot>
        ${
          host.toolbar
            ? (host.toolbarItems ?? DEFAULT_TOOLBAR).map((name) =>
                host.tool(name),
              )
            : nothing
        }
        ${(host.actions ?? []).map(
          (action) =>
            html`<button
              type="button"
              @click=${() =>
                host.send('action', {
                  id: action.id,
                  index: host.index,
                  item,
                })}
            >
              ${action.label}
            </button>`,
        )}
        ${host.button(
          host.text('lightboxClose'),
          '✕',
          () => host.close('button'),
          undefined,
          'close',
        )}
      </div>
      <div class="main">
        ${side && host.thumbPosition === 'start' ? thumbs : nothing}
        <div
          class="stage"
          part="stage"
          @pointerdown=${(e: PointerEvent) => host.onPointerDown(e)}
          @pointermove=${(e: PointerEvent) => host.onPointerMove(e)}
          @pointerup=${(e: PointerEvent) => host.onPointerUp(e)}
          @pointercancel=${(e: PointerEvent) => {
            host.pointers.delete(e.pointerId);
            host.drag = null;
          }}
          @dblclick=${(e: MouseEvent) => host.onDoubleClick(e)}
          @wheel=${(e: WheelEvent) => host.onWheel(e)}
          @contextmenu=${(e: Event) => {
            if (!host.contextMenuItems) return;
            e.preventDefault();
            host.panel = 'menu';
            host.requestUpdate();
          }}
        >
          ${host.opened ? host.renderStage() : nothing}
          ${
            total > 1
              ? [
                  host.button(
                    host.text('lightboxPrevious'),
                    host.direction === 'rtl' ? '›' : '‹',
                    () => host.previous('button'),
                    undefined,
                    'nav previous',
                  ),
                  host.button(
                    host.text('lightboxNext'),
                    host.direction === 'rtl' ? '‹' : '›',
                    () => host.next('button'),
                    undefined,
                    'nav next',
                  ),
                ]
              : nothing
          }
          ${
            host.selection.includes(host.index)
              ? html`<span class="mark" aria-hidden="true">★</span>`
              : nothing
          }
          ${host.renderFeature('minimap', 'watermark')}
          ${host.renderFeature('minimap', 'minimap')}
          ${
            host.panel === 'overview'
              ? html`<div class="overview">
                  ${host.renderFeature('thumbnails', false)}
                </div>`
              : nothing
          }
        </div>
        ${side && host.thumbPosition === 'end' ? thumbs : nothing}
        ${host.renderFeature('infoPanel')}
      </div>
      <div class="foot">
        ${
          pageCount > 1
            ? [
                host.button(host.text('lightboxPrevious'), '↑', () => {
                  host.page = Math.max(1, host.page - 1);
                  host.requestUpdate();
                }),
                html`<span
                  >${host.text('lightboxPage', {
                    page: host.digits(host.page),
                    pages: host.digits(pageCount),
                  })}</span
                >`,
                host.button(host.text('lightboxNext'), '↓', () => {
                  host.page = Math.min(pageCount, host.page + 1);
                  host.requestUpdate();
                }),
              ]
            : nothing
        }
        ${
          host.keyboardAlternatives && host.canZoom
            ? ['pan-left', 'pan-right', 'pan-up', 'pan-down'].map(
                (action, i) =>
                  host.button(action, ['←', '→', '↑', '↓'][i]!, () =>
                    host.run(action, 'button'),
                  ),
              )
            : nothing
        }
        ${
          host.fetching
            ? html`<span role="status">${host.text('lightboxLoading')}</span>`
            : nothing
        }
        ${
          host.inspector && host.pixel
            ? html`<output>${host.pixel}</output>`
            : nothing
        }
        ${changes ? html`<span part="changes">${changes}</span>` : nothing}
        ${
          host.status
            ? html`<span role="status">${host.status}</span>`
            : nothing
        }
        ${caption} ${side ? nothing : thumbs}
        ${
          host.showKeymap
            ? html`<small>${host.text('lightboxKeys')}</small>`
            : nothing
        }
        <div
          id="description"
          class=${host.textAlternative === 'visible' ? '' : 'sr'}
          ?hidden=${host.textAlternative === 'hidden'}
        >
          ${host.describe()} ${host.getAttribute('aria-description') ?? ''}
        </div>
      </div>
      ${host.renderFeature('overlays', 'panels')}
      ${
        host.popup
          ? html`<div class="popup" role="status">${host.popup}</div>`
          : nothing
      }
    </div>
  </dialog>`;
}
