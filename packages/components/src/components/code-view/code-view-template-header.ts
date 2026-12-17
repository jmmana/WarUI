import { nothing, html } from 'lit';
import { countText, formatCodeView } from './code-view-messages.js';
import { closeFind, openFind } from './code-view-find.js';
import { renderActions, getExplainStatement } from './code-view-chrome.js';
import { applyExpand, toggleFormat } from './code-view-fold.js';
import { handleDownload, handleCopy } from './code-view-copy.js';
import { type ViewScope } from './code-view-template-state.js';

/** Renders the header bar with language, counts, status and buttons. */
export function renderHeader(scope: ViewScope) {
  const { host, langLabel, m, total, loc } = scope;
  return host.noHeader || host.inline
        ? nothing
        : html`<div class="header" part="header">
            <span class="lang" part="language">${langLabel}</span>
            ${host.fileName ? html`<span class="file-name" part="file-name">${host.fileName}</span>` : nothing}
            ${host.showCount ? html`<span class="count" part="count">${countText(m, total, loc, 'linesOne', 'lines')}</span>` : nothing}
            <slot name="header-start"></slot>
            ${renderDiffSummary(scope)}
            <span class="spacer"></span>
            ${renderStatusButton(scope)}
            <slot name="header-end"></slot>
            ${host.searchable ? html`<button type="button" part="button find-button" aria-expanded=${String(host._findOpen)} @click=${() => (host._findOpen ? closeFind(host) : openFind(host))}>${m.find}</button>` : nothing}
            ${renderActions(host)}
            ${host.explainable ? html`<button type="button" part="button explain-button" @click=${() => void getExplainStatement(host, 0)}>${m.explain}</button>` : nothing}
            ${renderFormatButton(scope)}
            ${host.expandable ? html`<button type="button" class="expand-button" part="button expand-button" aria-haspopup="dialog" aria-expanded=${String(host._full)} @click=${() => applyExpand(host)}>${m.expandView}</button>` : nothing}
            ${host.downloadable ? html`<button type="button" part="button download-button" @click=${() => void handleDownload(host)}>${m.download}</button>` : nothing}
            ${renderCopyButton(scope)}
          </div>`;
}

/** Renders the diff summary and badge of the header. */
export function renderDiffSummary(scope: ViewScope) {
  const { summary, m, host } = scope;
  return summary
                ? html`<span
                      class="diff-summary"
                      part="diff-summary"
                      aria-label=${formatCodeView(m.diffSummary, summary)}
                      >+${summary.added} -${summary.removed}</span
                    >${host.fmtDiffInfo ? html`<span class="diff-badge" part="status diff-badge" role="status">${host.fmtDiffInfo.unchanged ? m.tokensUnchanged : m.tokensChanged}</span>` : nothing}`
                : nothing;
}

/** Renders the status button of the header. */
export function renderStatusButton(scope: ViewScope) {
  const { checks, host, status, m } = scope;
  return checks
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
                : nothing;
}

/** Renders the SQL format toggle of the header. */
export function renderFormatButton(scope: ViewScope) {
  const { host, m } = scope;
  return host.formatToggle && host.langDef.family === 'sql'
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
                : nothing;
}

/** Renders the copy button of the header. */
export function renderCopyButton(scope: ViewScope) {
  const { host, m } = scope;
  return host.noCopy
                ? nothing
                : html`<button
                    type="button"
                    part="button copy-button"
                    @click=${() => void handleCopy(host)}
                  >
                    ${host._copied ? m.copied : m.copy}
                  </button>`;
}
