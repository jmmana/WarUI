import type { CodeViewHost } from './code-view-host.js';
import { type TemplateResult, html, nothing } from 'lit';
import {
  applyFold,
  applyUnfold,
  computeElidedLines,
  toggleElide,
  type toggleRanges,
} from './code-view-fold.js';
import { formatCodeView } from './code-view-messages.js';
import { getCalloutList, getSegments, getSegmentsWithHints, renderSeg } from './code-view-segments.js';

type FoldRange = ReturnType<typeof toggleRanges>[number];
type Marker = NonNullable<CodeViewHost['gutterMarkers']>[number];

/** Renders the line text with its elide, fold-placeholder and show-more buttons. */
export function renderLineText(
  host: CodeViewHost,
  i: number,
  foldStart: FoldRange | undefined,
  folded: boolean,
): TemplateResult {
  const n = i + 1;
  const m = host.msg;
  const elided = computeElidedLines(host, i);
  const elideOpen = host.elideAt > 0 && host._elideOpen.has(i);
  return html`<span class="text" part="text"
    >${getSegmentsWithHints(host, i)}${
      elided || elideOpen
        ? html`<button
            type="button"
            class="elide-toggle"
            part="more"
            aria-expanded=${elideOpen ? 'true' : 'false'}
            @click=${() => toggleElide(host, i)}
          >
            ${elideOpen ? m.showLess : formatCodeView(m.showMoreChars, { n: elided })}
          </button>`
        : nothing
    }${
      folded && foldStart
        ? html`<button
            type="button"
            class="fold-placeholder"
            part="fold-placeholder"
            aria-expanded="false"
            @click=${() => applyUnfold(host, n)}
          >
            ${formatCodeView(m.foldedLines, { n: foldStart.end - foldStart.start })}
          </button>`
        : nothing
    }${renderMoreChars(host, i)}</span
  >`;
}

/** Renders the button that reveals the rest of a line cut at maxLineLength. */
function renderMoreChars(host: CodeViewHost, i: number): TemplateResult | typeof nothing {
  const full = host.rawLines[i] ?? '';
  const cap = host.maxLineLength > 0 ? host.maxLineLength : Infinity;
  if (full.length <= cap || host._expanded.has(i)) return nothing;
  return html`<button
    type="button"
    class="more-chars"
    part="more"
    @click=${() => {
      host._expanded = new Set([...host._expanded, i]);
    }}
  >
    ${formatCodeView(host.msg.showMoreChars, { n: full.length - cap })}
  </button>`;
}

/** Renders the fold toggle button, or its spacer when folding is on. */
export function renderFoldToggle(
  host: CodeViewHost,
  n: number,
  foldStart: FoldRange | undefined,
  folded: boolean,
): TemplateResult | typeof nothing {
  const m = host.msg;
  return foldStart
        ? html`<button
            type="button"
            class="fold-toggle"
            part="fold-toggle"
            aria-expanded=${folded ? 'false' : 'true'}
            aria-label=${folded ? m.unfoldLines : m.foldLines}
            @click=${() => (folded ? applyUnfold(host, n) : applyFold(host, n))}
          ></button>`
        : host.folding
          ? html`<span class="fold-space" aria-hidden="true"></span>`
          : nothing;
}

/** Renders the gutter marker (icon plus slot) for a line, if one is set. */
export function renderGutterMarker(marker: Marker | undefined, n: number): TemplateResult | typeof nothing {
  return marker
        ? html`<span
            class="gutter-marker"
            part="gutter-marker"
            role="img"
            aria-label=${String(marker.label ?? '')}
            title=${String(marker.label ?? '')}
            >${String(marker.icon ?? '')}<slot
              name=${`gutter-marker-${n}`}
            ></slot
          ></span>`
        : nothing;
}

/** Focus callout for the code view. */
export function focusCallout(host: CodeViewHost, id: string): void {
  host.renderRoot.querySelector<HTMLElement>(`#${id}`)?.focus();
}

/** Renders the numbered callout marker buttons for a line. */
export function renderCalloutMarkers(
  host: CodeViewHost,
  callouts: ReturnType<typeof getCalloutList>,
): TemplateResult[] {
  const m = host.msg;
  return callouts.map(
      (c) =>
        html`<button
          type="button"
          class="callout-marker"
          part="callout"
          id=${`co-${c.n}`}
          data-n=${c.n}
          aria-label=${formatCodeView(m.calloutMarker, { n: c.n })}
          @click=${() => focusCallout(host, `cl-${c.n}`)}
        ></button>`,
    );
}

/** Renders the line text, with the screen-reader diff prefix and the split-view twin or empty side. */
export function renderLineBody(
  host: CodeViewHost,
  i: number,
  text: TemplateResult,
): TemplateResult {
  const m = host.msg;
  const row = host.diffRows?.[i];
  const side = host.diffRows && host.diffLayout === 'split' ? row : undefined;
  const srPrefix =
    row && row.kind !== 'same'
      ? html`<span class="sr-only"
          >${row.kind === 'added' ? m.diffAdded : m.diffRemoved}:
        </span>`
      : nothing;
  const dup = html`<span class="text split-dup" aria-hidden="true"
    >${getSegments(host, i).map((x) => renderSeg(host, x))}</span
  >`;
  const empty = html`<span class="text empty-side" aria-hidden="true"></span>`;
  return html`${srPrefix}${side ? (side.kind === 'added' ? html`${empty}${text}` : side.kind === 'removed' ? html`${text}${empty}` : html`${text}${dup}`) : text}`;
}

/** Appends the line-widget blocks (up to 50) that belong to line n after the line row. */
export function renderLineWidgets(
  host: CodeViewHost,
  n: number,
  lineRow: TemplateResult,
): TemplateResult {
  const widgets = (host.lineWidgets ?? [])
    .filter((w) => w && Math.floor(Number(w.line)) === n)
    .slice(0, 50);
  if (!widgets.length) return lineRow;
  return html`${lineRow}${widgets.map(
    (w) =>
      html`<div class="line-widget" part="line-widget" data-widget-line=${n}>
        ${w.content instanceof Node ? w.content : String(w.content ?? '')}
      </div>`,
  )}`;
}
