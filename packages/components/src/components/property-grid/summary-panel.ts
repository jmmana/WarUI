/** `showChangeSummary`: the pending changes, with a way back for each. */
import { html, nothing, type TemplateResult } from 'lit';
import { createEntry, getPending, type Pending } from './change-summary.js';
import { emitFormatterWarning } from './change-text.js';
import { getDrawnRows } from './defaults.js';
import { renderList } from './summary-list.js';
import { isKept } from './kept.js';
import { applyPathReset } from './reset.js';
import { applyRevertRequest } from './row-reset.js';
import { focusProperty, type GridContext } from './features/grid.js';
import type { WarPropertySummaryEntry } from './reset-types.js';

/** The text of an entry: `summaryFormatter`, else old and new. */
function renderText(context: GridContext, entry: WarPropertySummaryEntry) {
  const format = context.host.summaryFormatter;
  if (format) {
    try {
      const made: unknown = format(entry);
      // A button needs a name: nothing falls back to the plain text.
      if (typeof made === 'string' && made) return made;
    } catch (error) {
      const named = ['summaryFormatter', format] as const;
      emitFormatterWarning(context.host, named, error);
    }
  }
  const { label, previousText, text } = entry;
  const before = context.text('propertyGridPreviously', {
    value: previousText,
  });
  return html`<span class="name">${label}:</span>
    <span class="old" aria-hidden="true" title=${previousText}
      >${previousText}</span
    ><span class="hidden">${before}</span>
    <span aria-hidden="true">→</span>
    <span class="new" aria-hidden="true" title=${text}>${text}</span
    ><span class="hidden"
      >${context.text('propertyGridNow', { value: text })}</span
    >`;
}

const getPanel = (context: GridContext) =>
  context.host.shadowRoot?.querySelector<HTMLElement>('[part="summary"]');

/** Closes the popover, which may cover what gets the focus. */
function handlePanelClose(context: GridContext): void {
  const panel = getPanel(context);
  if (panel?.hasAttribute('popover')) panel.hidePopover?.();
}

/** Puts one change back and leaves the focus on its row, or the panel. */
async function handleWayBack(
  context: GridContext,
  { keys }: WarPropertySummaryEntry,
): Promise<void> {
  const isToDefault = context.host.diffAgainst === 'default';
  await (isToDefault
    ? applyPathReset(context, keys)
    : applyRevertRequest(context, keys));
  handlePanelClose(context);
  if (!(await focusProperty(context, [...keys]))) getPanel(context)?.focus();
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
  return html`<button
    part="summary-revert"
    type="button"
    aria-label=${name}
    title=${name}
    @click=${() => void handleWayBack(context, entry)}
  >
    ${isToDefault ? '↺' : '⤺'}
  </button>`;
}

/** One entry: the way to its row and the way back. */
function renderEntry(context: GridContext, pending: Pending): TemplateResult {
  const entry = createEntry(context, pending);
  return html`<button
      part="summary-entry"
      type="button"
      @click=${() => {
        handlePanelClose(context);
        void focusProperty(context, [...entry.keys]);
      }}
    >
      ${renderText(context, entry)}
    </button>
    ${renderWayBack(context, entry)}`;
}

/** Opens the popover under its button, inside the window. */
function handleToggle(event: Event): void {
  const panel = event.target as HTMLElement;
  if ((event as Event & { newState?: string }).newState !== 'open') return;
  const button = panel.previousElementSibling!;
  const box = button.getBoundingClientRect();
  const room = panel.ownerDocument.documentElement.clientWidth;
  const left = Math.min(box.left, room - panel.offsetWidth);
  panel.style.left = `${Math.max(0, left)}px`;
  panel.style.top = `${box.bottom}px`;
}

/** The panel as a labelled region, or behind a button as a popover. */
function renderPanel(context: GridContext, position: string): TemplateResult {
  const drawn = getDrawnRows(context.host);
  const pending = getPending(context, drawn);
  const isPopover = position === 'popover';
  const panel = html`<section
    part="summary"
    id="changes"
    tabindex="-1"
    class=${position}
    popover=${isPopover ? 'auto' : nothing}
    aria-label=${context.text('propertyGridSummary')}
    @toggle=${handleToggle}
  >
    ${
      pending.length
        ? renderList(context, pending.length, (i) =>
            renderEntry(context, pending[i]!),
          )
        : html`<p>${context.text('propertyGridNoChanges')}</p>`
    }
  </section>`;
  if (!isPopover) return panel;
  const count = pending.length;
  return html`<button part="review" type="button" popovertarget="changes">
      ${context.text('propertyGridReview', { count })}</button
    >${panel}`;
}

/** The rows with the summary under or beside them. */
export function renderWithSummary(
  context: GridContext,
  main: TemplateResult,
): TemplateResult {
  const { showChangeSummary, changeSummaryPosition } = context.host;
  const position = changeSummaryPosition ?? 'bottom';
  const panel = showChangeSummary ? renderPanel(context, position) : nothing;
  // One template for all but `side`, so that the rows stay as they are.
  return showChangeSummary && position === 'side'
    ? html`<div class="split">${main}${panel}</div>`
    : html`${main}${panel}`;
}
