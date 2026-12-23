import { html, nothing } from 'lit';
import { applyDiagnosticJump } from './code-view-navigation.js';
import { getProblemActions } from './code-view-validation.js';
import { formatCodeView } from './code-view-messages.js';
import { getCalloutList } from './code-view-segments.js';
import { focusCallout, focusLine } from './code-view-lines.js';
import { handleCopySelectedLines } from './code-view-copy.js';
import { type ViewScope } from './code-view-template-state.js';

/** Renders the JSON path bar. */
export function renderPathBar(scope: ViewScope) {
  const { host, m } = scope;
  return host.jsonPath && host._path
        ? html`<div class="path-readout" part="path" role="status">
            <code>${host._path}</code>
            <button
              type="button"
              part="button path-button"
              @click=${() => {
                void navigator.clipboard
                  ?.writeText(host._path)
                  .catch(() => undefined);
                host.emit('code-view-action', {
                  id: 'copy-path',
                  path: host._path,
                });
              }}
            >
              ${m.copyPath}
            </button>
          </div>`
        : nothing;
}

/** Renders the open problems list. */
export function renderProblems(scope: ViewScope) {
  const { host, m } = scope;
  return host._problemsOpen && host.merged.length
        ? html`<ul class="problems" part="problems" aria-label=${m.problems}>
            ${host.merged.map(
              (d, i) =>
                html`<li>
                  <button
                    type="button"
                    part="problem"
                    @click=${() => applyDiagnosticJump(host, i)}
                  >
                    <span aria-hidden="true"
                      >${d.severity === 'error' ? '×' : d.severity === 'warning' ? '!' : 'i'}</span
                    >
                    ${d.line}:${d.column} ${d.message}
                  </button>
                  ${getProblemActions(host, d).map(
                    (a) =>
                      html`<button
                        type="button"
                        part="button problem-action"
                        class="problem-action"
                        ?disabled=${a.disabled === true}
                        @click=${() =>
                          host.emit('code-view-action', {
                            id: a.id,
                            diagnostic: d,
                            text: host.visible,
                          })}
                      >
                        ${a.label}
                      </button>`,
                  )}
                </li>`,
            )}
          </ul>`
        : nothing;
}

/** Renders the hover tooltip. */
export function renderHover(scope: ViewScope) {
  const { host } = scope;
  return host._hover
        ? html`<div class="hover" part="hover" role="tooltip">
            ${host._hover.text}
          </div>`
        : nothing;
}

/** Renders the collapse toggle bar. */
export function renderCollapseBar(scope: ViewScope) {
  const { host, m, total } = scope;
  return host.collapsible
        ? html`<div class="collapse" part="collapse">
            <button
              type="button"
              part="button"
              aria-expanded=${String(!host._collapsed)}
              aria-controls="scroller"
              @click=${() => (host._collapsed = !host._collapsed)}
            >
              ${
                host._collapsed
                  ? formatCodeView(m.collapsedLines, {
                      n: total - host.collapseAfter,
                    })
                  : m.expandedLines
              }
            </button>
          </div>`
        : nothing;
}

/** Renders the stream failure notice. */
export function renderStreamNotice(scope: ViewScope) {
  const { host, m, total } = scope;
  return host._streamStatus
        ? html`<div class="notice stream-notice" part="notice" role="status">
            ${formatCodeView(m.streamFailed, { n: total })}
          </div>`
        : nothing;
}

/** Renders the truncation notice. */
export function renderTruncatedNotice(scope: ViewScope) {
  const { host, m } = scope;
  return host.truncatedFrom
        ? html`<div class="notice" part="notice">
            ${formatCodeView(m.truncated, { shown: host.visible.length, total: host.truncatedFrom })}
          </div>`
        : nothing;
}

/** Renders the screen reader annotation list. */
export function renderAnnotationList(scope: ViewScope) {
  const { host } = scope;
  return host.annList.length
        ? html`<ul class="sr-only" aria-label="Annotations">
            ${host.annList.map((a) => html`<li>Line ${a.line}: ${a.message}</li>`)}
          </ul>`
        : nothing;
}

/** Renders the callout legend list. */
export function renderCalloutList(scope: ViewScope) {
  const { host, m } = scope;
  return getCalloutList(host).length
        ? html`<ol
            class="callout-legend"
            part="callout-legend"
            aria-label=${m.calloutLegend}
          >
            ${getCalloutList(host).map(
              (c) =>
                html`<li id=${`cl-${c.n}`} tabindex="-1" data-n=${c.n}>
                  <span class="callout-text">${c.label}</span>
                  <button
                    type="button"
                    class="callout-back"
                    part="button"
                    aria-label=${formatCodeView(m.calloutBack, { n: c.n })}
                    @click=${() => focusCallout(host, `co-${c.n}`)}
                  >
                    ↑
                  </button>
                </li>`,
            )}
          </ol>`
        : nothing;
}

/** Renders the go to line bar. */
export function renderGotoBar(scope: ViewScope) {
  const { host, m } = scope;
  return host._goto
        ? html`<div class="find goto" part="goto" role="search">
            <input
              type="number"
              class="goto-input"
              part="find-input"
              min="1"
              aria-label=${m.gotoLine}
              @keydown=${(e: KeyboardEvent) => {
                if (e.key === 'Escape') host._goto = false;
                if (e.key === 'Enter') {
                  e.preventDefault();
                  host._goto = false;
                  focusLine(host, Number((e.target as HTMLInputElement).value));
                }
              }}
            />
          </div>`
        : nothing;
}

/** Renders the selection action bar. */
export function renderSelectionBar(scope: ViewScope) {
  const { host, m } = scope;
  return host._sel
        ? html`<div class="sel-bar" part="sel-bar">
            <button
              type="button"
              part="button"
              @click=${() => void handleCopySelectedLines(host)}
            >
              ${formatCodeView(m.copyLines, { a: host._sel[0], b: host._sel[1] })}
            </button>
          </div>`
        : nothing;
}

/** Renders the token inspector. */
export function renderInspector(scope: ViewScope) {
  const { host } = scope;
  return host.inspect
        ? html`<div class="inspector" part="inspector" role="status">
              ${host._inspected || '-'}
            </div>
            <ul class="legend" part="legend">
              ${[
                ...new Set(host.tokenCache.lines.flat().map((t) => t.category)),
              ]
                .filter((c) => c !== 'text')
                .map((c) => html`<li><span class=${`t-${c}`}>${c}</span></li>`)}
            </ul>`
        : nothing;
}
