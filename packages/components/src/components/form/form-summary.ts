/** The error summary, and the messages that belong to no field. */
import { html, nothing, type TemplateResult } from 'lit';
import type { FormText } from './form-field-rules.js';
import type { WarFormErrorSummaryOptions } from './form-display-types.js';
import { renderTemplate } from './form-template.js';

export interface SummaryEntry {
  path: string;
  message: string;
  /** Absent for a message of the whole form. */
  label?: string;
  id?: string;
  focus?: (() => void) | undefined;
}

/** `true` is the list above the fields; an object may move it and add warnings. */
export function getSummaryOptions(
  option: boolean | WarFormErrorSummaryOptions | undefined,
): Required<Omit<WarFormErrorSummaryOptions, 'title'>> &
  Pick<WarFormErrorSummaryOptions, 'title'> {
  const own = typeof option === 'object' && option ? option : {};
  return {
    enabled: typeof option === 'object' ? own.enabled !== false : !!option,
    position: own.position ?? 'top',
    includeWarnings: own.includeWarnings === true,
    title: own.title,
    showOn: own.showOn ?? 'always',
    perField: own.perField ?? 'all',
    linkItems: own.linkItems !== false,
    updateHash: own.updateHash === true,
  };
}

function renderEntry(entry: SummaryEntry, text: FormText): TemplateResult {
  if (!entry.focus) {
    const { label, message } = entry;
    return html`<li>
      ${label ? text('formErrorItem', { label, message }) : message}
    </li>`;
  }
  const { label, message, focus, id } = entry;
  return html`<li>
    <a
      part="summary-link"
      href="#${id ?? ''}"
      @click=${(event: Event) => {
        event.preventDefault();
        focus();
      }}
      >${label ? text('formErrorItem', { label, message }) : message}</a
    >
  </li>`;
}

function renderSection(
  entries: readonly SummaryEntry[],
  key: 'formSummaryTitle' | 'formWarningsTitle',
  id: string,
  text: FormText,
  { title, linkItems }: { title?: unknown; linkItems?: boolean } = {},
): unknown {
  if (!entries.length) return nothing;
  const count = entries.length;
  const own = title && renderTemplate(title, { count }, { path: '' });
  return html`<h2 class="summary-title" part="summary-title" id=${id}>
      ${own || text(key, { count })}
    </h2>
    <ul part="summary-list" aria-labelledby=${id}>
      ${entries.map((entry) =>
        renderEntry(
          linkItems === false ? { ...entry, focus: undefined } : entry,
          text,
        ),
      )}
    </ul>`;
}

/** A list with links to the fields; without it, only the form's own messages. */
export function renderSummary(
  entries: readonly SummaryEntry[],
  warnings: readonly SummaryEntry[],
  option: boolean | WarFormErrorSummaryOptions | undefined,
  text: FormText,
): unknown {
  const options = getSummaryOptions(option);
  const { enabled, position, includeWarnings } = options;
  if (!enabled) {
    const own = entries.filter((entry) => !entry.path || !entry.focus);
    if (!own.length) return nothing;
    return html`<div class="form-error" part="form-error">
      ${own.map((entry) => html`<div>${entry.message}</div>`)}
    </div>`;
  }
  const extra = includeWarnings ? warnings : [];
  if (!entries.length && !extra.length) return nothing;
  return html`<div
    class="summary ${position}"
    part="summary"
    role="region"
    tabindex="-1"
    aria-labelledby=${entries.length ? 'title' : 'warnings'}
  >
    ${renderSection(entries, 'formSummaryTitle', 'title', text, options)}
    ${renderSection(extra, 'formWarningsTitle', 'warnings', text, {
      linkItems: options.linkItems,
    })}
  </div>`;
}
