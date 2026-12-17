import type { CodeViewHost } from './code-view-host.js';
import { type TemplateResult, html, nothing } from 'lit';
import {
  applyDiagnosticJump,
  applyPathTracking,
} from './code-view-navigation.js';
import {
  applyExpand,
  getHiddenByFold,
  toggleFormat,
} from './code-view-fold.js';
import {
  applyOccurrenceHighlight,
  handleCodeClick,
  handleCodeOver,
  handleKeydown,
} from './code-view-events.js';
import { closeFind, openFind } from './code-view-find.js';
import { countText, formatCodeView } from './code-view-messages.js';
import {
  focusCallout,
  focusLine,
  renderFull,
  renderLine,
} from './code-view-lines.js';
import { getCalloutList } from './code-view-segments.js';
import { getDiffGaps } from './code-view-diff.js';
import {
  getExplainStatement,
  renderActions,
  renderFind,
  renderStatusView,
} from './code-view-chrome.js';
import { getProblemActions, hasBuiltinChecks } from './code-view-validation.js';
import {
  handleCopy,
  handleCopySelectedLines,
  handleDownload,
  handleGutterClick,
} from './code-view-copy.js';
import { handleScroll } from './code-view-virtual.js';
import { repeat } from 'lit/directives/repeat.js';

/** Render for the code view. */
export function renderCodeViewTemplate(host: CodeViewHost): TemplateResult {
  const m = host.msg;
  const langLabel = host.languageLabel || host.langDef.label;
  const status = renderStatusView(host);
  const checks =
    hasBuiltinChecks(host) || !!host.validator || host.merged.length > 0;
  const region =
    host.label || formatCodeView(m.region, { language: langLabel });
  const lines = host.rawLines;
  const total = lines.length;
  const loc = host.locale || host.ownerDocument.documentElement.lang || 'en';
  const blank = !host.streaming && host.visible.trim() === '';
  const collapsed = host.collapsible && host._collapsed;
  const virtual = host.virtualActive;
  const from = virtual ? Math.min(host._vStart, total) : 0;
  const to = virtual
    ? Math.min(host._vEnd, total)
    : collapsed
      ? host.collapseAfter
      : total;
  const indexes = Array.from(
    { length: Math.max(0, to - from) },
    (_, k) => from + k,
  );
  const gaps = virtual ? [] : getDiffGaps(host);
  const hiddenFold = virtual ? new Set<number>() : getHiddenByFold(host);
  const items: Array<
    { line: number } | { gap: { start: number; end: number } }
  > = [];
  for (const i of indexes) {
    if (hiddenFold.has(i + 1)) continue;
    const g = gaps.find((x) => i >= x.start && i < x.end);
    if (!g) items.push({ line: i });
    else if (i === g.start) items.push({ gap: g });
  }
  const summary = host.diffSummary;
  return html`<div
    class="base"
    part="base"
    data-streaming=${host.streaming ? '' : nothing}
    data-stream-status=${host._streamStatus || nothing}
    data-focus=${[...host.parsedMarks.values()].includes('focus') ? '' : nothing}
  >
    ${
      host.noHeader || host.inline
        ? nothing
        : html`<div class="header" part="header">
            <span class="lang" part="language">${langLabel}</span>
            ${host.fileName ? html`<span class="file-name" part="file-name">${host.fileName}</span>` : nothing}
            ${host.showCount ? html`<span class="count" part="count">${countText(m, total, loc, 'linesOne', 'lines')}</span>` : nothing}
            <slot name="header-start"></slot>
            ${
              summary
                ? html`<span
                      class="diff-summary"
                      part="diff-summary"
                      aria-label=${formatCodeView(m.diffSummary, summary)}
                      >+${summary.added} -${summary.removed}</span
                    >${host.fmtDiffInfo ? html`<span class="diff-badge" part="status diff-badge" role="status">${host.fmtDiffInfo.unchanged ? m.tokensUnchanged : m.tokensChanged}</span>` : nothing}`
                : nothing
            }
            <span class="spacer"></span>
            ${
              checks
                ? html`<slot name="status"
                    ><button
                      type="button"
                      class="status"
                      part="status"
                      data-state=${host.status}
                      data-severity=${status.severity || nothing}
                      data-glyph=${status.glyph}
                      aria-expanded=${host.merged.length ? String(host._problemsOpen) : nothing}
                      title=${host.status === 'valid' ? m.statusLimits : nothing}
                      @click=${() => {
                        if (host.merged.length)
                          host._problemsOpen = !host._problemsOpen;
                      }}
                    >
                      ${status.text}
                    </button></slot
                  >`
                : nothing
            }
            <slot name="header-end"></slot>
            ${host.searchable ? html`<button type="button" part="button find-button" aria-expanded=${String(host._findOpen)} @click=${() => (host._findOpen ? closeFind(host) : openFind(host))}>${m.find}</button>` : nothing}
            ${renderActions(host)}
            ${host.explainable ? html`<button type="button" part="button explain-button" @click=${() => void getExplainStatement(host, 0)}>${m.explain}</button>` : nothing}
            ${
              host.formatToggle && host.langDef.family === 'sql'
                ? html`<button
                    type="button"
                    part="button format-button"
                    aria-pressed=${String(host.formatted)}
                    aria-disabled=${host.streaming ? 'true' : nothing}
                    ?disabled=${host.streaming}
                    title=${host.streaming ? m.formatWhenComplete : nothing}
                    @click=${() => toggleFormat(host)}
                  >
                    ${m.format}
                  </button>`
                : nothing
            }
            ${host.expandable ? html`<button type="button" class="expand-button" part="button expand-button" aria-haspopup="dialog" aria-expanded=${String(host._full)} @click=${() => applyExpand(host)}>${m.expandView}</button>` : nothing}
            ${host.downloadable ? html`<button type="button" part="button download-button" @click=${() => void handleDownload(host)}>${m.download}</button>` : nothing}
            ${
              host.noCopy
                ? nothing
                : html`<button
                    type="button"
                    part="button copy-button"
                    @click=${() => void handleCopy(host)}
                  >
                    ${host._copied ? m.copied : m.copy}
                  </button>`
            }
          </div>`
    }
    ${renderFind(host)}
    ${
      host.jsonPath && host._path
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
        : nothing
    }
    ${renderFull(host)}
    ${
      host._problemsOpen && host.merged.length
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
        : nothing
    }
    <div
      class="scroller"
      part="scroller"
      id="scroller"
      data-diff-layout=${host.diffRows ? host.diffLayout : nothing}
      role=${host.inline ? nothing : 'region'}
      aria-label=${host.inline ? nothing : region}
      tabindex=${host.inline ? nothing : '0'}
      @keydown=${(e: KeyboardEvent) => handleKeydown(host, e)}
      @scroll=${(e: Event) => handleScroll(host, e)}
    >
      <div
        class="code"
        part="code"
        dir="ltr"
        role=${host.reading === 'lines' ? 'list' : nothing}
        data-layout=${host.diffRows ? host.diffLayout : nothing}
        data-ws=${host.showWhitespace ? '' : nothing}
        data-line-select=${host.lineSelect ? '' : nothing}
        @click=${(e: Event) => {
          handleGutterClick(host, e as MouseEvent);
          handleCodeClick(host, e);
        }}
        @mouseover=${(e: Event) => {
          handleCodeOver(host, e);
          applyPathTracking(host, e);
        }}
        @focusin=${(e: Event) => {
          handleCodeOver(host, e);
          applyPathTracking(host, e);
        }}
        @mouseleave=${() => host.occurrenceHighlight && applyOccurrenceHighlight(host, null)}
      >
        ${
          blank
            ? html`<div class="empty" part="placeholder" role="status">
                ${host.placeholder || m.emptyCode}
              </div>`
            : html`${virtual ? html`<div class="vtop" aria-hidden="true"></div>` : nothing}${repeat(
                items,
                (it) => ('line' in it ? it.line : `gap${it.gap.start}`),
                (it) =>
                  'line' in it
                    ? renderLine(host, it.line)
                    : html`<div class="diff-gap" part="diff-gap">
                        <button
                          type="button"
                          part="button"
                          @click=${() => {
                            host._diffOpen = new Set([
                              ...host._diffOpen,
                              it.gap.start,
                            ]);
                          }}
                        >
                          ${formatCodeView(m.showUnchanged, {
                            n: it.gap.end - it.gap.start,
                          })}
                        </button>
                      </div>`,
              )}${virtual ? html`<div class="vbottom" aria-hidden="true"></div>` : nothing}`
        }
      </div>
    </div>
    ${
      host._hover
        ? html`<div class="hover" part="hover" role="tooltip">
            ${host._hover.text}
          </div>`
        : nothing
    }
    ${
      host.collapsible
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
        : nothing
    }
    ${
      host._streamStatus
        ? html`<div class="notice stream-notice" part="notice" role="status">
            ${formatCodeView(m.streamFailed, { n: total })}
          </div>`
        : nothing
    }
    ${
      host.truncatedFrom
        ? html`<div class="notice" part="notice">
            ${formatCodeView(m.truncated, { shown: host.visible.length, total: host.truncatedFrom })}
          </div>`
        : nothing
    }
    ${host.hiddenLines ? html`<div class="notice" part="notice">${formatCodeView(m.moreLines, { n: host.hiddenLines })}</div>` : nothing}
    ${
      host.annList.length
        ? html`<ul class="sr-only" aria-label="Annotations">
            ${host.annList.map((a) => html`<li>Line ${a.line}: ${a.message}</li>`)}
          </ul>`
        : nothing
    }
    ${
      getCalloutList(host).length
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
        : nothing
    }
    ${
      host._goto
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
        : nothing
    }
    ${
      host._sel
        ? html`<div class="sel-bar" part="sel-bar">
            <button
              type="button"
              part="button"
              @click=${() => void handleCopySelectedLines(host)}
            >
              ${formatCodeView(m.copyLines, { a: host._sel[0], b: host._sel[1] })}
            </button>
          </div>`
        : nothing
    }
    ${
      host.inspect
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
        : nothing
    }
    ${host.caption ? html`<div class="caption" part="caption">${host.caption}</div>` : nothing}
    <div class="footer" part="footer">
      <slot name="footer"></slot><slot name="explain"></slot>
    </div>
  </div>`;
}
