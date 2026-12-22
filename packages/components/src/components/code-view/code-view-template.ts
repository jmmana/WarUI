import { type CodeViewHost } from './code-view-host.js';
import { type TemplateResult, html, nothing } from 'lit';
import { getEngine } from './code-view-engine.js';
import { renderFind } from './code-view-chrome.js';
import { renderFull } from './code-view-lines.js';
import { formatCodeView } from './code-view-messages.js';
import { resolveViewState } from './code-view-template-state.js';
import { renderHeader } from './code-view-template-header.js';
import { renderPathBar, renderProblems, renderHover, renderCollapseBar, renderStreamNotice, renderTruncatedNotice, renderAnnotationList, renderCalloutList, renderGotoBar, renderSelectionBar, renderInspector } from './code-view-template-panels.js';
import { renderCodeScroller } from './code-view-template-body.js';

/** Render for the code view. */
export function render(host: CodeViewHost): TemplateResult {
  const scope = resolveViewState(host);
  const { m } = scope;
  return html`<div
    class="base"
    part="base"
    data-engine=${getEngine(host) ? '' : nothing}
    data-streaming=${host.streaming ? '' : nothing}
    data-stream-status=${host._streamStatus || nothing}
    data-focus=${[...host.parsedMarks.values()].includes('focus') ? '' : nothing}
  >
    ${renderHeader(scope)}
    ${renderFind(host)}
    ${renderPathBar(scope)}
    ${renderFull(host)}
    ${renderProblems(scope)}
    ${renderCodeScroller(scope)}
    ${renderHover(scope)}
    ${renderCollapseBar(scope)}
    ${renderStreamNotice(scope)}
    ${renderTruncatedNotice(scope)}
    ${host.hiddenLines ? html`<div class="notice" part="notice">${formatCodeView(m.moreLines, { n: host.hiddenLines })}</div>` : nothing}
    ${renderAnnotationList(scope)}
    ${renderCalloutList(scope)}
    ${renderGotoBar(scope)}
    ${renderSelectionBar(scope)}
    ${renderInspector(scope)}
    ${host.caption ? html`<div class="caption" part="caption">${host.caption}</div>` : nothing}
    <div class="footer" part="footer">
      <slot name="footer"></slot><slot name="explain"></slot>
    </div>
  </div>`;
}
