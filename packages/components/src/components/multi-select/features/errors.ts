/** Error block with a custom template or tooltip, the limit hint and server-error chip marks. */
import { css, html, nothing } from 'lit';
import type { WarFeatureController } from '../../../base/features.js';
import type { MultiSelectHost } from '../multi-select-host.js';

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
  return html`${renderLimitHint(host)}${renderError(host)}`;
}

/** "4 of 4 selected", while `max-behavior="block"` has closed the other options. */
function renderLimitHint(host: MultiSelectHost) {
  const max = host.maxSelected;
  const count = host.model.values.length;
  if (host.maxBehavior !== 'block' || max === undefined || count < max)
    return nothing;
  const text = (host.locale || '').startsWith('es')
    ? `${count} de ${max} seleccionados`
    : `${count} of ${max} selected`;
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
    ${
      host.errorTemplate
        ? host.errorTemplate(host.errors)
        : html`<slot name="error">${host.errors[0]?.message}</slot>`
    }
  </div>`;
}

/** Marks the chips that a server error names by their value. */
function setChipMarks(host: MultiSelectHost): void {
  const chips = host.renderRoot.querySelectorAll<HTMLElement>('[part~="chip"]');
  chips.forEach((chip, index) => {
    const value = String(host.model.values[index]);
    const issue = host.serverIssues.find((entry) => entry.key === value);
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
