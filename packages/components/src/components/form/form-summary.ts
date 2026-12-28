/** The error summary, and the messages that belong to no field. */
import { html, nothing, type TemplateResult } from 'lit';
import type { FormText } from './form-field-rules.js';
import type { WarFormErrorSummaryOptions } from './form-display-types.js';
import type { SummaryRenderers } from './form-renderers.js';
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

function renderEntry(
  entry: SummaryEntry,
  text: FormText,
  own?: Node | Node[],
): TemplateResult {
  if (own) return html`<li>${own}</li>`;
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
  {
    title,
    linkItems,
    custom,
  }: {
    title?: unknown;
    linkItems?: boolean;
    custom?: SummaryRenderers | undefined;
  } = {},
): unknown {
  if (!entries.length) return nothing;
  const count = entries.length;
  const own = title
    ? renderTemplate(title, { count }, { path: '' })
    : undefined;
  const severity = key === 'formSummaryTitle' ? 'error' : 'warning';
  const whole =
    severity === 'error' &&
    custom?.getContainer(entries, own || text(key, { count }), id);
  if (whole) return whole;
  return html`<h2 class="summary-title" part="summary-title" id=${id}>
      ${own || text(key, { count })}
    </h2>
    <ul part="summary-list" aria-labelledby=${id}>
      ${entries.map((one) => {
        const entry = linkItems === false ? { ...one, focus: undefined } : one;
        return renderEntry(entry, text, custom?.getItem(entry, severity));
      })}
    </ul>`;
}

/** A list with links to the fields; without it, only the form's own messages. */
export function renderSummary(
  entries: readonly SummaryEntry[],
  warnings: readonly SummaryEntry[],
  option: boolean | WarFormErrorSummaryOptions | undefined,
  text: FormText,
  custom?: SummaryRenderers,
  retry?: { label: string; run: () => void },
): unknown {
  const options = getSummaryOptions(option);
  const { enabled, position, includeWarnings } = options;
  if (!enabled) return nothing;
  const extra = includeWarnings ? warnings : [];
  if (!entries.length && !extra.length) return nothing;
  return html`<div
    class="summary ${position}"
    part="summary"
    role="region"
    tabindex="-1"
    aria-labelledby=${entries.length ? 'title' : 'warnings'}
  >
    ${renderSection(entries, 'formSummaryTitle', 'title', text, {
      ...options,
      custom,
    })}
    ${renderSection(extra, 'formWarningsTitle', 'warnings', text, {
      linkItems: options.linkItems,
      custom,
    })}
    ${
      retry && entries.length
        ? html`<button type="button" part="summary-retry" @click=${retry.run}>
            ${retry.label}
          </button>`
        : nothing
    }
  </div>`;
}
