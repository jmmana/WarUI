import { msg } from './search-box-api.js';
import { html, nothing } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { browserRecognizer } from './search-box-constants.js';
import type { SearchBoxHost } from './search-box-host.js';

/** Renders the refinement breadcrumb chip list for active filter steps. */
function renderRefinementChain(host: SearchBoxHost) {
  return (
      html`<ol class="chips" part="chain">
        ${host.chain.map(
          (step, index) =>
            html`<li class="chip">
              ${step}<button
                type="button"
                aria-label=${msg(host, 'searchBoxRemoveStep', { step })}
                @click=${() => host.clearRefinements(index)}
              >
                ×
              </button>
            </li>`,
        )}
      </ol>`
  );
}

/** Renders previous/next pagination buttons around the current result page. */
function renderSearchPager(host: SearchBoxHost, page: number) {
  return (
      html`<div class="meta" part="pager">
        <button
          type="button"
          aria-label=${msg(host, 'searchBoxPagePrevious')}
          ?disabled=${page <= 1}
          @click=${() => host.setPage((page ?? 1) - 1)}
        >
          ‹
        </button>
        <span>${msg(host, 'searchBoxPage', { page: page })}</span>
        <button
          type="button"
          aria-label=${msg(host, 'searchBoxPageNext')}
          @click=${() => host.setPage((page ?? 1) + 1)}
        >
          ›
        </button>
      </div>`
  );
}

/** Executes renderExtras for WarSearchBox. */
export function renderExtras(host: SearchBoxHost) {
  const parts = [];
  if (host.chain.length) parts.push(renderRefinementChain(host));
  if (host.image)
    parts.push(
      html`<div class="meta">
        <img
          part="image-preview"
          src=${host.image.url}
          alt=${host.image.file.name}
        />
        <span>${host.image.file.name}</span>
        <button
          type="button"
          aria-label=${msg(host, 'searchBoxImageClear')}
          @click=${() => host.clearImage()}
        >
          ×
        </button>
      </div>`,
    );
  if (host.page !== undefined) parts.push(renderSearchPager(host, host.page));
  if (host.debug)
    parts.push(
      html`<pre part="debug">
${JSON.stringify(host.getState(), null, 1)}</pre>`,
    );
  return [host.renderFeature('media'), host.renderFeature('dates'), ...parts];
}

/** Handles showTip callback for WarSearchBox. */
export function showTip(host: SearchBoxHost, event: Event): void {
  const button = event.currentTarget as HTMLElement;
  if (!host.tooltips) return;
  host.tip = {
    text: button.getAttribute('aria-label') ?? '',
    part: button.getAttribute('part') ?? '',
  };
}

/** Handles hideTip callback for WarSearchBox. */
export function hideTip(host: SearchBoxHost): void {
  host.tip = undefined;
}

/** Executes tool for WarSearchBox. */
export function tool(host: SearchBoxHost, part: string, label: string, symbol: string, run: () => void, pressed?: boolean,) {
  return html`<span class="tool">
    <button
      type="button"
      part=${part}
      aria-label=${label}
      aria-pressed=${ifDefined(pressed === undefined ? undefined : String(pressed))}
      ?disabled=${host.disabled}
      @focus=${host.showTip}
      @blur=${host.hideTip}
      @mouseenter=${host.showTip}
      @keydown=${(event: KeyboardEvent) => {
        if (event.key === 'Escape') host.hideTip();
      }}
      @click=${run}
    >
      ${symbol}
    </button>
    ${
      host.tip?.part === part
        ? html`<span class="tooltip" part="tooltip" role="tooltip"
            >${host.tip.text}</span
          >`
        : nothing
    }
  </span>`;
}

type FilePickFactory = (use: (file: File) => void) => (event: Event) => void;

/** Renders voice dictation, image attachment, and barcode scan tool controls. */
function renderMediaSearchTools(host: SearchBoxHost, pick: FilePickFactory, open: (id: string) => () => void, detector: boolean) {
  return [
    host.voice && (host.recognizer ?? browserRecognizer())
      ? host.tool(
          'voice-button',
          msg(host, host.listening ? 'searchBoxVoiceStop' : 'searchBoxVoice'),
          host.listening ? '■' : '🎤',
          () => host.toggleVoice(),
          host.listening,
        )
      : nothing,
    host.imageSearch
      ? html`${host.tool('image-button', msg(host, 'searchBoxImage'), '🖼', open('image-file'))}<input
            id="image-file"
            type="file"
            accept="image/*"
            hidden
            @change=${pick((file) => host.attachImage(file))}
          />`
      : nothing,
    host.scan && detector
      ? html`${host.tool('scan-button', msg(host, 'searchBoxScan'), '▥', open('scan-file'))}<input
            id="scan-file"
            type="file"
            accept="image/*"
            capture="environment"
            hidden
            @change=${pick((file) => void host.scanImage(file))}
          />`
      : nothing,
  ];
}

/** Renders query builder toggle, follow toggle, and new-results badge tools. */
function renderExtraActionTools(host: SearchBoxHost) {
  return [
    host.builder
      ? host.tool(
          'builder-button',
          msg(host, 'searchBoxBuilder'),
          '☰',
          () => void host.toggleBuilder(),
          host.builderOpen,
        )
      : nothing,
    host.followable && host.value
      ? host.tool(
          'follow-button',
          msg(host, 'searchBoxFollow'),
          host.followed ? '🔔' : '🔕',
          () => {
            host.followed = !host.followed;
            host.emit('follow', {
              followed: host.followed,
              query: host.normalizedValue,
            });
          },
          host.followed,
        )
      : nothing,
    host.followed && host.newCount
      ? html`<span class="badge" part="badge" role="status"
          >${msg(host, 'searchBoxNew', { count: host.newCount })}</span
        >`
      : nothing,
  ];
}

/** Executes renderTools for WarSearchBox. */
export function renderTools(host: SearchBoxHost) {
  const pick = (use: (file: File) => void) => (event: Event) => {
    const input = event.currentTarget as HTMLInputElement;
    const file = input.files?.[0];
    if (file) use(file);
    input.value = '';
  };
  const open = (id: string) => () =>
    host.renderRoot.querySelector<HTMLInputElement>(`#${id}`)?.click();
  const detector = 'BarcodeDetector' in globalThis;
  return [
    ...renderMediaSearchTools(host, pick, open, detector),
    ...renderExtraActionTools(host),
  ];
}
