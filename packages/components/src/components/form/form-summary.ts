/** The error summary, and the messages that belong to no field. */
import { html, nothing, type TemplateResult } from 'lit';
import type { FormText } from './form-field-rules.js';

export interface SummaryEntry {
  message: string;
  /** Absent for a message of the whole form. */
  label?: string;
  id?: string;
  focus?: () => void;
}

function renderEntry(entry: SummaryEntry, text: FormText): TemplateResult {
  if (!entry.focus) return html`<li>${entry.message}</li>`;
  const { label, message, focus, id } = entry;
  return html`<li>
    <a
      part="summary-link"
      href="#${id ?? ''}"
      @click=${(event: Event) => {
        event.preventDefault();
        focus();
      }}
      >${text('formErrorItem', { label, message })}</a
    >
  </li>`;
}

/** A list with links to the fields; without it, only the form's own messages. */
export function renderSummary(
  entries: readonly SummaryEntry[],
  hasSummary: boolean,
  text: FormText,
): unknown {
  const list = hasSummary ? entries : entries.filter((entry) => !entry.focus);
  if (!list.length) return nothing;
  if (!hasSummary)
    return html`<div class="form-error" part="form-error">
      ${list.map((entry) => html`<div>${entry.message}</div>`)}
    </div>`;
  return html`<div class="summary" part="summary" role="group" tabindex="-1" aria-labelledby="title">
    <p class="summary-title" part="summary-title" id="title">
      ${text('formSummaryTitle', { count: list.length })}
    </p>
    <ul part="summary-list">
      ${list.map((entry) => renderEntry(entry, text))}
    </ul>
  </div>`;
}
