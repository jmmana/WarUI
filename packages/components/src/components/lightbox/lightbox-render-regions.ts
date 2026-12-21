import { html, nothing, type TemplateResult } from 'lit';
import { DEFAULT_TOOLBAR } from './lightbox-constants.js';
import type { LightboxHost } from './lightbox-host.js';

/** Renders the toolbar with title, tools, custom actions and the close button. */
export function renderBar(host: LightboxHost, label: string): TemplateResult {
  const item = host.current;
  return html`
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
  `;
}

/** Renders the previous and next buttons when there is more than one slide. */
function renderNavButtons(host: LightboxHost): unknown {
  if (host.slides.length <= 1) return nothing;
  const isRtl = host.direction === 'rtl';
  return [
    host.button(
      host.text('lightboxPrevious'),
      isRtl ? '›' : '‹',
      () => host.previous('button'),
      undefined,
      'nav previous',
    ),
    host.button(
      host.text('lightboxNext'),
      isRtl ? '‹' : '›',
      () => host.next('button'),
      undefined,
      'nav next',
    ),
  ];
}

/** Renders the page up, page indicator and page down controls of a document. */
function renderPager(host: LightboxHost, pageCount: number): unknown {
  if (pageCount <= 1) return nothing;
  return [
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
  ];
}

/** Renders the stage with navigation buttons, selection mark and overlays. */
export function renderStageArea(host: LightboxHost): TemplateResult {
  return html`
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
      ${host.opened ? host.renderStage() : nothing} ${renderNavButtons(host)}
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
  `;
}

/** Renders the slide description for assistive technology. */
function renderDescription(host: LightboxHost): unknown {
  return html`
    <div
      id="description"
      class=${host.textAlternative === 'visible' ? '' : 'sr'}
      ?hidden=${host.textAlternative === 'hidden'}
    >
      ${host.describe()} ${host.getAttribute('aria-description') ?? ''}
    </div>
  `;
}

/** Renders the footer with paging, status, caption, thumbnails and description. */
export function renderFoot(
  host: LightboxHost,
  caption: unknown,
  thumbs: unknown,
  side: boolean,
): TemplateResult {
  const pages = host.current?.pages;
  const pageCount = Array.isArray(pages)
    ? pages.length
    : typeof pages === 'number'
      ? pages
      : 0;
  const changes = host.changeSummary ? host.describeChanges() : '';
  return html`
    <div class="foot">
      ${renderPager(host, pageCount)}
      ${
        host.keyboardAlternatives && host.canZoom
          ? ['pan-left', 'pan-right', 'pan-up', 'pan-down'].map((action, i) =>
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
      ${host.status ? html`<span role="status">${host.status}</span>` : nothing}
      ${caption} ${side ? nothing : thumbs}
      ${
        host.showKeymap
          ? html`<small>${host.text('lightboxKeys')}</small>`
          : nothing
      }
      ${renderDescription(host)}
    </div>
  `;
}
