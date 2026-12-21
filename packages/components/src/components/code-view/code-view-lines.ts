import type { CodeViewHost } from './code-view-host.js';
import { type TemplateResult, html, nothing } from 'lit';
import type { WarCodeView } from './war-code-view.js';
import {
  applyCollapse,
  toggleRanges,
} from './code-view-fold.js';
import {
  renderCalloutMarkers,
  renderFoldToggle,
  renderGutterMarker,
  renderLineBody,
  renderLineText,
  renderLineWidgets,
} from './code-view-line-parts.js';
import { applyScrollToLine } from './code-view-navigation.js';
import { formatCodeView } from './code-view-messages.js';
import {
  getCalloutList,
  getLineLabel,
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

export { focusCallout } from './code-view-line-parts.js';

/** Joins the diagnostic messages of a line into one tooltip text. */
function formatMarkTitle(marks: ReturnType<CodeViewHost['byLine']['get']>): string | undefined {
  return marks
    ?.map(
      (d) =>
        `${d.message}${d.code || d.source ? ` (${[d.code, d.source].filter(Boolean).join(', ')})` : ''}`,
    )
    .join('\n');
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
  const title = formatMarkTitle(marks);
  const full = host.rawLines[i] ?? '';
  const m = host.msg;
  const foldStart = host.folding
    ? toggleRanges(host).find((r) => r.start === n)
    : undefined;
  const folded = !!foldStart && host._folded.has(n);
  const marker = (host.gutterMarkers ?? []).find(
    (g) => g && Math.floor(Number(g.line)) === n,
  );
  const body = renderLineBody(host, i, renderLineText(host, i, foldStart, folded));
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
    ${renderFoldToggle(host, n, foldStart, folded)}${renderGutterMarker(marker, n)}<span class="gutter" part="gutter" aria-hidden="true"
      >${host.lineNumbers ? html`<span class="ln" part="line-number">${getLineLabel(host, i)}</span>` : nothing}<span
        class="mark"
        part="marker"
        data-severity=${worst ?? nothing}
        title=${title ?? nothing}
      ></span
    ></span>
    ${body}${renderCalloutMarkers(host, callouts)}
  </div>`;
  return renderLineWidgets(host, n, lineRow);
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
