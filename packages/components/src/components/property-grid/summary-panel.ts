/** `showChangeSummary`: the pending changes, with a way back for each. */
import { html, nothing, type TemplateResult } from 'lit';
import { getSummaryEntries } from './change-summary.js';
import { isKept } from './kept.js';
import { applyPathReset } from './reset.js';
import { applyRevertRequest } from './row-reset.js';
import { focusProperty, type GridContext } from './features/grid.js';
import type { WarPropertySummaryEntry } from './reset-types.js';

/** The text of an entry: `summaryFormatter`, else old and new. */
function renderText(context: GridContext, entry: WarPropertySummaryEntry) {
  const format = context.host.summaryFormatter;
  if (format) return format(entry);
  const { label, previousText, text } = entry;
  return html`<span class="name">${label}:</span>
    <span class="old" title=${previousText}>${previousText}</span>
    <span aria-hidden="true">→</span>
    <span class="new" title=${text}>${text}</span>`;
}

/** The way back of one entry, unless the property refuses it. */
function renderWayBack(context: GridContext, entry: WarPropertySummaryEntry) {
  const { host } = context;
  const isToDefault = host.diffAgainst === 'default';
  const isRefused = isKept(context, entry.keys, 'property', !isToDefault);
  if (host.readOnly || context.isDisabled || isRefused) return nothing;
  const name = context.text(
    isToDefault ? 'propertyGridReset' : 'propertyGridRevert',
    { name: entry.label },
  );
  const goBack = () =>
    isToDefault
      ? applyPathReset(context, entry.keys)
      : applyRevertRequest(context, entry.keys);
  return html`<button
    part="summary-revert"
    type="button"
    aria-label=${name}
    title=${name}
    @click=${() => void goBack()}
  >
    ${isToDefault ? '↺' : '⤺'}
  </button>`;
}

function renderList(
  context: GridContext,
  entries: readonly WarPropertySummaryEntry[],
): TemplateResult {
  if (!entries.length)
    return html`<p>${context.text('propertyGridNoChanges')}</p>`;
  return html`<ul>
    ${entries.map(
      (entry) =>
        html`<li>
          <button
            part="summary-entry"
            type="button"
            @click=${() => void focusProperty(context, [...entry.keys])}
          >
            ${renderText(context, entry)}
          </button>
          ${renderWayBack(context, entry)}
        </li>`,
    )}
  </ul>`;
}

/** The panel as a labelled region, or behind a button as a popover. */
function renderPanel(context: GridContext, position: string): TemplateResult {
  const entries = getSummaryEntries(context);
  const name = context.text('propertyGridSummary');
  const isPopover = position === 'popover';
  const panel = html`<section
    part="summary"
    id="changes"
    class=${position}
    popover=${isPopover ? 'auto' : nothing}
    aria-label=${name}
  >
    ${renderList(context, entries)}
  </section>`;
  if (!isPopover) return panel;
  return html`<button part="review" type="button" popovertarget="changes">
      ${context.text('propertyGridReview', { count: entries.length })}
    </button>
    ${panel}`;
}

/** The rows with the summary under or beside them. */
export function renderWithSummary(
  context: GridContext,
  main: TemplateResult,
): TemplateResult {
  const { showChangeSummary, changeSummaryPosition } = context.host;
  if (!showChangeSummary) return main;
  const position = changeSummaryPosition ?? 'bottom';
  const panel = renderPanel(context, position);
  return position === 'side'
    ? html`<div class="split">${main}${panel}</div>`
    : html`${main}${panel}`;
}
