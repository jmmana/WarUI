/** Error block with a custom template or tooltip, the counter and the chip error marks. */
import { css, html, nothing } from 'lit';
import type { WarFeatureController } from '../../../base/features.js';
import { getLocalText } from '../ms-i18n.js';
import type { MultiSelectHost } from '../multi-select-host.js';
import { getErrorText, getItemOfValue } from '../multi-select-validation.js';

export const styles = css`
  [part~='chip'][data-error] {
    outline: 2px solid var(--war-ms-error-color, var(--war-color-danger));
  }
  [part='limit-hint'] {
    font-size: var(--war-font-size-sm);
    opacity: 0.8;
  }
  [part='error'][data-placement='tooltip'] {
    position: absolute;
    z-index: 2;
    padding: var(--war-space-xs);
    border: 1px solid var(--war-ms-error-color, var(--war-color-danger));
    border-radius: var(--war-radius-sm);
    background: var(--war-color-surface);
  }
`;

/** Renders the limit hint and the error block below the field. */
export function render(host: MultiSelectHost) {
  return html`${host.showCounter ? renderCounter(host) : renderLimitHint(host)}${renderError(host)}`;
}

/** The selection count under `show-counter`, linked to the input as its description. */
function renderCounter(host: MultiSelectHost) {
  const count = host.model.values.length;
  const max = host.maxSelected;
  const text =
    max === undefined
      ? host.countText.replace('{n}', String(count))
      : getLocalText(host, 'limit', { count, max });
  return html`<div part="limit-hint counter" id="${host.uid}-count" role="status">${text}</div>`;
}

/** "4 of 4 selected", while `max-behavior="block"` has closed the other options. */
function renderLimitHint(host: MultiSelectHost) {
  const max = host.maxSelected;
  const count = host.model.values.length;
  if (host.maxBehavior !== 'block' || max === undefined || count < max)
    return nothing;
  const text = getLocalText(host, 'limit', { count, max });
  return html`<div part="limit-hint" role="status">${text}</div>`;
}

/** The error block, drawn by errorTemplate when there is one. */
function renderError(host: MultiSelectHost) {
  if (!host.showErrors || host.errorPlacement === 'none' || !host.errorsVisible)
    return nothing;
  return html`<div
    part="error"
    id="${host.uid}-error"
    role="alert"
    data-placement=${host.errorPlacement}
  >
    ${renderMessages(host)}
  </div>`;
}

/** The template's block, else the slot with the first error or all of them. */
function renderMessages(host: MultiSelectHost): unknown {
  const issues = host.errors;
  const message = issues[0]?.message ?? '';
  if (host.errorTemplate) {
    const params = {
      count: host.model.values.length,
      min: host.minSelected,
      max: host.maxSelected,
    };
    try {
      return host.errorTemplate(issues, { key: issues[0]?.key ?? 'invalid', message, params });
    } catch (error) {
      console.warn('war-multi-select: errorTemplate threw', error);
    }
  }
  return html`<slot name="error"
    >${
      host.showAllErrors
        ? issues.map((issue) => html`<div>${issue.message}</div>`)
        : message
    }</slot
  >`;
}

/** Marks the chips that a server error names, or whose value is not an option. */
function setChipMarks(host: MultiSelectHost): void {
  const chips = host.renderRoot.querySelectorAll<HTMLElement>('[part~="chip"]');
  chips.forEach((chip, index) => {
    const value = String(host.model.values[index]);
    const orphan = !host.allowOrphans && getItemOfValue(host, host.model.values[index]) === undefined;
    const issue =
      host.serverIssues.find((entry) => entry.key === value) ??
      (orphan ? { message: getErrorText(host, 'orphan') } : undefined);
    chip.toggleAttribute('data-error', !!issue);
    if (issue) {
      chip.setAttribute('aria-invalid', 'true');
      chip.setAttribute('aria-description', issue.message);
    } else {
      chip.removeAttribute('aria-invalid');
      chip.removeAttribute('aria-description');
    }
  });
}

/** Re-marks the chips after every update. */
export function createController(host: MultiSelectHost): WarFeatureController {
  return { hostUpdated: () => setChipMarks(host) };
}
