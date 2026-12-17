import type { CodeViewHost } from './code-view-host.js';
import { type TemplateResult, html, nothing } from 'lit';
import type { WarCodeView } from './war-code-view.js';
import {
  applyCollapse,
  applyFold,
  applyUnfold,
  computeElidedLines,
  toggleElide,
  toggleRanges,
} from './code-view-fold.js';
import { applyScrollToLine } from './code-view-navigation.js';
import { formatCodeView } from './code-view-messages.js';
import {
  getCalloutList,
  getLineLabel,
  getSegments,
  getSegmentsWithHints,
  renderSeg,
} from './code-view-segments.js';

/** Render full for the code view. */
export function renderFull(
  host: CodeViewHost,
): TemplateResult | typeof nothing {
  if (!host._full) return nothing;
  const view = host.ownerDocument.createElement(host.localName) as WarCodeView;
  view.code = host.visible;
  view.language = host.langDef.id;
  if (host.dialect) view.dialect = host.dialect;
  view.lineNumbers = true;
  view.wrap = host.wrap;
  view.theme = host.theme;
  view.diagnostics = host.diagnostics;
  view.folding = host.folding;
  view.noShortcuts = host.noShortcuts;
  view.setAttribute('exportparts', 'base,scroller');
  return html`<dialog
    class="full"
    part="full"
    aria-label=${host.label || formatCodeView(host.msg.region, { language: host.langDef.label })}
    @close=${() => applyCollapse(host)}
    @cancel=${() => applyCollapse(host)}
  >
    <button
      type="button"
      part="button close-button"
      @click=${() => applyCollapse(host)}
    >
      ${host.msg.closeView}
    </button>
    ${view}
  </dialog>`;
}

/** Focus callout for the code view. */
export function focusCallout(host: CodeViewHost, id: string): void {
  host.renderRoot.querySelector<HTMLElement>(`#${id}`)?.focus();
}

/** Render line for the code view. */
export function renderLine(host: CodeViewHost, i: number): TemplateResult {
  const n = i + 1;
  const marks = host.byLine.get(n);
  const worst = marks?.[0]?.severity;
  const highlighted = host.highlighted.has(n) || host.revealed.has(n);
  const current = host.current >= 0 && host.merged[host.current]?.line === n;
  const row = host.diffRows?.[i];
  const kind = row && row.kind !== 'same' ? row.kind : host.parsedMarks.get(n);
  const title = marks
    ?.map(
      (d) =>
        `${d.message}${d.code || d.source ? ` (${[d.code, d.source].filter(Boolean).join(', ')})` : ''}`,
    )
    .join('\n');
  const full = host.rawLines[i] ?? '';
  const cap = host.maxLineLength > 0 ? host.maxLineLength : Infinity;
  const cut = full.length > cap && !host._expanded.has(i);
  const m = host.msg;
  const elided = computeElidedLines(host, i);
  const elideOpen = host.elideAt > 0 && host._elideOpen.has(i);
  const foldStart = host.folding
    ? toggleRanges(host).find((r) => r.start === n)
    : undefined;
  const folded = !!foldStart && host._folded.has(n);
  const marker = (host.gutterMarkers ?? []).find(
    (g) => g && Math.floor(Number(g.line)) === n,
  );
  const side = host.diffRows && host.diffLayout === 'split' ? row : undefined;
  const text = html`<span class="text" part="text"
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
      folded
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
    }${
      cut
        ? html`<button
            type="button"
            class="more-chars"
            part="more"
            @click=${() => {
              host._expanded = new Set([...host._expanded, i]);
            }}
          >
            ${formatCodeView(m.showMoreChars, { n: full.length - cap })}
          </button>`
        : nothing
    }</span
  >`;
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
  const widgets = (host.lineWidgets ?? [])
    .filter((w) => w && Math.floor(Number(w.line)) === n)
    .slice(0, 50);
  const callouts = getCalloutList(host).filter((c) => c.line === n);
  const lineRow = html`<div
    class="line"
    part=${`line${highlighted ? ' line-highlight' : ''}${worst ? ` line-${worst}` : ''}${kind ? ` line-${kind}` : ''}`}
    data-line=${n}
    role=${host.reading === 'lines' ? 'listitem' : nothing}
    aria-label=${host.reading === 'lines' ? formatCodeView(m.lineAnnounce, { n: getLineLabel(host, i), text: full.slice(0, 200) }) : nothing}
    data-caret=${host.streaming && host.streamingCaret && host.motion !== 'none' && n === host.rawLines.length ? '' : nothing}
    data-selected=${host._sel && n >= host._sel[0] && n <= host._sel[1] ? '' : nothing}
    data-mark=${kind ?? nothing}
    data-diff=${row?.kind ?? nothing}
    ?data-highlight=${highlighted}
    ?data-current=${current}
    tabindex=${host.reading === 'lines' && n === host._cur ? '0' : '-1'}
  >
    ${
      foldStart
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
          : nothing
    }${
      marker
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
        : nothing
    }<span class="gutter" part="gutter" aria-hidden="true"
      >${host.lineNumbers ? html`<span class="ln" part="line-number">${getLineLabel(host, i)}</span>` : nothing}<span
        class="mark"
        part="marker"
        data-severity=${worst ?? nothing}
        title=${title ?? nothing}
      ></span
    ></span>
    ${srPrefix}${side ? (side.kind === 'added' ? html`${empty}${text}` : side.kind === 'removed' ? html`${text}${empty}` : html`${text}${dup}`) : text}${callouts.map(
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
    )}
  </div>`;
  if (!widgets.length) return lineRow;
  return html`${lineRow}${widgets.map(
    (w) =>
      html`<div class="line-widget" part="line-widget" data-widget-line=${n}>
        ${w.content instanceof Node ? w.content : String(w.content ?? '')}
      </div>`,
  )}`;
}

/** Moves focus to a shown line (1-based); the position survives a change of reading mode. */
export function focusLine(host: CodeViewHost, n: number): boolean {
  const total = host.rawLines.length;
  if (!total) return false;
  host._cur = Math.max(1, Math.min(total, Math.floor(n)));
  void applyScrollToLine(host, host._cur).then(() => {
    host.renderRoot
      .querySelector<HTMLElement>(`.line[data-line="${host._cur}"]`)
      ?.focus();
  });
  return true;
}
