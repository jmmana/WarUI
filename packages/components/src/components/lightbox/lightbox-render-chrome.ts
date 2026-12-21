import { html, nothing, type TemplateResult } from 'lit';
import { keyed } from 'lit/directives/keyed.js';
import { stepIndex } from './lightbox-model.js';
import type { WarLightboxToolbarItem } from './lightbox-types.js';
import type { LightboxHost } from './lightbox-host.js';

/** Executes button for WarLightbox. */
export function button(
  host: LightboxHost,
  label: string,
  content: string,
  run: () => unknown,
  pressed?: boolean,
  className = '',
): TemplateResult {
  return html`<button
    type="button"
    class=${className || nothing}
    aria-label=${label}
    title=${label}
    aria-pressed=${pressed === undefined ? nothing : String(pressed)}
    @click=${() => void run()}
  >
    ${content}
  </button>`;
}

/** Executes tool for WarLightbox. */
export function tool(
  host: LightboxHost,
  name: WarLightboxToolbarItem,
): unknown {
  if (name === 'zoom')
    return host.canZoom
      ? [
          host.button(host.text('lightboxZoomOut'), '−', () => host.zoomOut()),
          host.button(
            host.text('lightboxZoomReset'),
            new Intl.NumberFormat(host.language, {
              style: 'percent',
              numberingSystem: host.numberingSystem || undefined,
            }).format(host.view.zoom),
            () => host.resetView(),
          ),
          host.button(host.text('lightboxZoomIn'), '+', () => host.zoomIn()),
        ]
      : nothing;
  if (name === 'rotate')
    return [
      host.button(host.text('lightboxRotate'), '⟳', () => host.rotate()),
      host.button(host.text('lightboxFlip'), '⇋', () => host.flip()),
    ];
  if (name === 'fullscreen')
    return host.button(
      host.text('lightboxFullscreen'),
      '⛶',
      () => host.run('fullscreen', 'button'),
      host.expanded,
    );
  if (name === 'play')
    return host.button(
      host.text(host.playing ? 'lightboxPause' : 'lightboxPlay'),
      host.playing ? '⏸' : '▶',
      () => host.run('play', 'button'),
    );
  if (name === 'download') return toolDownload(host);
  return toolPanel(host, name);
}

/** Renders the download link for the current slide. */
function toolDownload(host: LightboxHost): unknown {
  const item = host.current;
  const url = host.source(host.index);
  return url
    ? html`<a
        class="button"
        href=${url}
        download=${(item?.title ?? 'media').replace(/[^\w.-]+/g, '-')}
        aria-label=${host.text('lightboxDownload')}
        title=${host.text('lightboxDownload')}
        @click=${() => host.count('download')}
        >⭳</a
      >`
    : nothing;
}

/** Renders the toolbar button for the panel and action tools. */
function toolPanel(host: LightboxHost, name: WarLightboxToolbarItem): unknown {
  if (name === 'original')
    return host.button(host.text('lightboxOriginal'), '↗', () =>
      host.openOriginal(),
    );
  if (name === 'share')
    return host.button(host.text('lightboxShare'), '⤴', () => host.share());
  if (name === 'copy')
    return host.button(host.text('lightboxCopy'), '🔗', () => host.copyLink());
  if (name === 'print')
    return host.button(host.text('lightboxPrint'), '⎙', () => host.print());
  if (name === 'info')
    return host.button(
      host.text('lightboxInfo'),
      'ⓘ',
      () => host.toggleInfo(),
      host.showInfo ?? host.infoPanel,
    );
  if (name === 'help')
    return host.button(host.text('lightboxHelp'), '?', () => host.showHelp());
  if (name === 'overview')
    return host.button(host.text('lightboxOverview'), '▦', () =>
      host.showOverview(),
    );
  if (name === 'select')
    return host.button(
      host.text('lightboxSelect'),
      host.selection.includes(host.index) ? '★' : '☆',
      () => host.toggleSelected(),
      host.selection.includes(host.index),
    );
  return host.button(
    host.text('lightboxCompare'),
    '◫',
    () => {
      host.compare = !host.compare;
    },
    host.compare,
  );
}

/** Executes renderIndicator for WarLightbox. */
export function renderIndicator(host: LightboxHost) {
  const total = host.slides.length;
  if (host.indicator === 'none' || !total) return nothing;
  if (host.indicator === 'bar' || host.indicator === 'dots')
    return host.renderFeature('overlays', 'indicator');
  return html`<span class="counter" part="counter">${host.counterText}</span>`;
}

/** Executes renderStage for WarLightbox. */
export function renderStage(host: LightboxHost): unknown {
  if (host.thrown || host.error)
    return html`<div class="fallback" role="alert">
      ${host.error || host.thrown}
      <button type="button" @click=${() => host.retry()}>
        ${host.text('lightboxRetry')}
      </button>
    </div>`;
  if (host.loading)
    return html`<div role="status">${host.text('lightboxLoading')}</div>`;
  if (host.invalid)
    return html`<div class="fallback" role="alert">
      ${host.text('lightboxFailed')}
    </div>`;
  if (!host.current)
    return html`<div role="status">
      <slot name="empty"
        >${host.emptyContent || host.text('lightboxEmpty')}</slot
      >
    </div>`;
  if (host.compare) {
    const [a, b] = host.comparePair ?? [
      host.index,
      stepIndex(host.index, 1, host.slides.length, true),
    ];
    return html`<div class="pair">
      ${host.renderSlide(a!)}${host.renderSlide(b!)}
    </div>`;
  }
  return keyed(host.index, host.renderSlide(host.index));
}
