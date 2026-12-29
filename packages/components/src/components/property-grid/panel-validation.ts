/** `descriptionPanel.showValidation`: what is wrong with the value, in words. */
import { html, nothing } from 'lit';
import { getPath } from './object-path.js';
import { getValidationResults } from './property-validation.js';
import type { PropertyRow } from './property-rows.js';
import type { GridContext } from './features/grid.js';
import type { WarPropertyValidationResult } from './property-grid-types.js';

/** The error of the row, and what else its validator says. */
function getPanelResults(
  { host }: GridContext,
  { descriptor, message, path, value, mixed }: PropertyRow,
): WarPropertyValidationResult[] {
  const all = host.descriptionPanel?.validationSeverity !== 'errors';
  // Several objects have their own report under the row.
  const rest =
    mixed || host.objects
      ? []
      : getValidationResults(
          descriptor,
          value,
          getPath(host.value, path.slice(0, -1)) as object,
        ).filter(
          (one) =>
            one.message !== message &&
            (all || one.severity !== 'warning'),
        );
  const first = message ? [{ message, severity: 'error' as const }] : [];
  return [...first, ...rest].sort(
    (a, b) =>
      Number(a.severity === 'warning') - Number(b.severity === 'warning'),
  );
}

/** The messages of the focused property; nothing when all is well. */
export function renderPanelValidation(
  context: GridContext,
  row: PropertyRow,
): unknown {
  const { host, text } = context;
  if (!host.descriptionPanel?.showValidation) return nothing;
  if (row.busy)
    return html`<p part="validation" data-severity="pending">
      ${text('propertyGridChecking')}
    </p>`;
  const results = getPanelResults(context, row);
  if (!results.length) return nothing;
  return html`<ul part="validation">
    ${results.map(({ message, severity }) => {
      const isWarning = severity === 'warning';
      return html`<li data-severity=${isWarning ? 'warning' : 'error'}>
        <span aria-hidden="true">${isWarning ? '⚠' : '✖'}</span>
        <span class="hidden"
          >${text(isWarning ? 'propertyGridWarning' : 'propertyGridError')}:
        </span>
        <span dir="auto">${message}</span>
      </li>`;
    })}
  </ul>`;
}
