/**
 * Lightbox indicator variants (dots/bar), context menu, help panel, print sheet,
 * side-by-side compare and density/size/touch-target styles.
 * Roadmap IDs: LBOX-A06-F01, LBOX-A06-F02, LBOX-A06-F03, LBOX-A06-F04.
 */
import { css, html, nothing } from 'lit';
import type { WarLightbox } from '../war-lightbox.js';
import type { LightboxInternals } from './internals.js';

const internal = (host: WarLightbox) => host as unknown as LightboxInternals;

export const styles = css`
  dialog[data-mode='dock'] {
    position: fixed;
    inset: auto 1rem 1rem auto;
    margin: 0;
    inline-size: var(--war-lightbox-width, min(24rem, 92vw));
    block-size: var(--war-lightbox-height, min(20rem, 60vh));
  }
  dialog[data-autohide] .bar {
    opacity: 0;
    transition: opacity var(--_ms);
  }
  dialog[data-autohide]:hover .bar,
  dialog[data-autohide] .bar:focus-within {
    opacity: 1;
  }
  .main {
    position: relative;
    display: flex;
    min-block-size: 0;
    min-inline-size: 0;
  }
  .stage {
    position: relative;
    flex: 1;
    display: grid;
    place-items: center;
    overflow: hidden;
    min-inline-size: 0;
    touch-action: none;
  }
  .slide {
    grid-area: 1 / 1;
    inline-size: 100%;
    block-size: 100%;
    min-block-size: 0;
    display: grid;
    grid-template-rows: minmax(0, 1fr);
    grid-template-columns: minmax(0, 1fr);
    place-items: center;
  }
  .slide[data-transition='fade'] {
    animation: fade var(--_ms) ease;
  }
  .slide[data-transition='slide'] {
    animation: slide var(--_ms) ease;
  }
  .view {
    position: relative;
    display: grid;
    place-items: center;
    max-inline-size: 100%;
    max-block-size: 100%;
    inline-size: 100%;
    block-size: 100%;
    min-block-size: 0;
    transform-origin: center;
  }
  .view[data-animate] {
    transition: transform var(--_ms) var(--war-lightbox-easing, ease);
  }
  .media {
    max-inline-size: 100%;
    max-block-size: 100%;
    inline-size: 100%;
    block-size: 100%;
    object-fit: var(--war-lightbox-fit, contain);
    min-block-size: 0;
  }
  .panorama {
    inline-size: 100%;
    block-size: 100%;
    background-repeat: repeat-x;
    background-size: auto 100%;
    cursor: ew-resize;
  }
  .compare {
    position: relative;
    inline-size: 100%;
    block-size: 100%;
  }
  .compare img {
    position: absolute;
    inset: 0;
  }
  .compare input {
    position: absolute;
    inset-inline: 1rem;
    inset-block-end: 0.5rem;
    inline-size: calc(100% - 2rem);
  }
  .pair {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: var(--_gap);
    inline-size: 100%;
    block-size: 100%;
  }
  .hotspot {
    position: absolute;
    transform: translate(-50%, -50%);
    border-radius: 50%;
    inline-size: 1.75rem;
    block-size: 1.75rem;
    padding: 0;
  }
  .mark {
    position: absolute;
    inset-block-start: 0.5rem;
    inset-inline-start: 0.5rem;
    font-size: 1.5em;
    color: var(--_accent);
  }
  .help,
  .menu,
  .popup,
  .tip {
    background: var(--_surface);
    border: 1px solid var(--_border);
    border-radius: var(--_radius);
    padding: 0.5rem 0.75rem;
  }
  .help,
  .menu,
  .popup {
    position: absolute;
    z-index: 4;
    inset-block-start: 3rem;
    inset-inline-end: var(--_gap);
    display: grid;
    gap: 0.35rem;
  }
  progress {
    accent-color: var(--_accent);
  }
  .dot {
    min-inline-size: 0.8rem;
    min-block-size: 0.8rem;
    inline-size: 0.8rem;
    block-size: 0.8rem;
    padding: 0;
    border-radius: 50%;
  }
  .dot[aria-current='true'] {
    background: var(--_accent);
  }
  dialog[data-density='compact'] {
    --_gap: 0.2rem;
    --war-lightbox-control-size: 1.75rem;
  }
  dialog[data-density='spacious'] {
    --_gap: 1rem;
  }
  dialog[data-size='sm'] {
    font-size: var(--war-font-size-sm, 0.875rem);
    inline-size: min(32rem, 92vw);
    block-size: min(24rem, 80vh);
  }
  dialog[data-size='lg'] {
    inline-size: 98vw;
    block-size: 96vh;
  }
  dialog[data-touch='large'] {
    --war-lightbox-control-size: 3.25rem;
  }
  dialog[data-touch='comfortable'] {
    --war-lightbox-control-size: 2.75rem;
  }
  dialog[data-theme='high-contrast'] {
    border: 3px solid var(--_text);
  }
  dialog[data-theme='high-contrast'] button {
    border: 2px solid var(--_text);
  }
  .sheet {
    display: none;
  }
  dialog[data-printing] .sheet {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(8rem, 1fr));
    gap: var(--_gap);
    position: absolute;
    inset: 0;
    z-index: 5;
    background: var(--_surface);
    padding: 1rem;
    overflow: auto;
  }
  .sheet-close {
    position: absolute;
    inset: auto auto 0.5rem 0.5rem;
    z-index: 6;
  }
`;

type Self = ReturnType<typeof internal>;

/** Renders the slide indicator (bar, dots or counter). */
function renderIndicator(host: WarLightbox, self: Self) {
  const total = self.slides.length;
  if (host.indicator === 'none' || !total) return nothing;
  if (host.indicator === 'bar')
    return html`<progress
max=${total}
.value=${host.index + 1}
aria-label=${self.counterText}
></progress>`;
  if (host.indicator === 'dots') {
    const start = Math.max(0, Math.min(host.index - 4, total - 9));
    return html`<span>
${self.slides
        .slice(start, start + 9)
        .map(
          (_, i) =>
            html`<button
type="button"
class="dot"
aria-label=${self.name(start + i)}
aria-current=${String(start + i === host.index)}
@click=${() => self.goTo(start + i, 'button')}
></button>`,
        )}
</span>`;
  }
  return html`<span class="counter" part="counter">${self.counterText}</span>`;
}

/** Renders the print sheet and its close button while printing. */
function renderPrintSheet(host: WarLightbox, self: Self) {
  const item = self.current;
  return self.printing
    ? html`<div class="sheet" aria-hidden="true">
${(host.printLayout === 'sheet'
            ? self.slides
            : item
              ? [item]
              : []
          ).map(
            (entry) =>
              html`<figure>
<img src=${self.thumb(entry)} alt="" />
<figcaption>${entry.title ?? entry.alt}</figcaption>
</figure>`,
          )}
</div>
<button
type="button"
class="sheet-close"
@click=${() => {
            self.printing = false;
            self.requestUpdate();
          }}
>
${self.text('lightboxClose')} ⎙
</button>`
    : nothing;
}

/** Renders the help, context menu and print sheet panels. */
function renderPanels(host: WarLightbox, self: Self) {
  const item = self.current;
  return html`${
    self.panel === 'help'
      ? html`<div class="help" role="note">
<strong>${self.text('lightboxHelp')}</strong>
<span>${self.text('lightboxKeys')}</span>
${Object.entries(host.keymap ?? {}).map(
            ([key, action]) => html`<span>${key}: ${action}</span>`,
          )}
</div>`
      : nothing
  }${
    self.panel === 'menu'
      ? html`<div class="menu" role="menu">
${(host.contextMenuItems ?? []).map(
            (entry) =>
              html`<button
type="button"
role="menuitem"
@click=${() => {
                  self.send('action', {
                    id: entry.id,
                    index: host.index,
                    item,
                  });
                  self.panel = null;
                  self.requestUpdate();
                }}
>
${entry.label}
</button>`,
          )}
</div>`
      : nothing
  }${renderPrintSheet(host, self)}`;
}

/** Renders the overlay for the requested region of the lightbox. */
export function render(host: WarLightbox, where: 'indicator' | 'panels') {
  const self = internal(host);
  return where === 'indicator'
    ? renderIndicator(host, self)
    : renderPanels(host, self);
}
