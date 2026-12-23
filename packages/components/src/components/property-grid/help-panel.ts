/** The panel that explains the active row. */
import { html, nothing, type TemplateResult } from 'lit';
import { formatMarkdown } from './format-description.js';
import type { WarPropertyDescriptor } from './property-grid-types.js';
import type { GridRow } from './property-row.js';
import type { GridContext } from './features/grid.js';

/** True unless `showHelpPanel` or `hideDescription` take the panel away. */
export const hasHelpPanel = ({ host }: GridContext): boolean =>
  host.showHelpPanel !== false && !host.hideDescription;

/** A description as `descriptionRenderer`, or its format, draws it. */
export function renderDescriptionText(
  { host }: GridContext,
  description: string,
  descriptor: WarPropertyDescriptor,
): unknown {
  if (host.descriptionRenderer)
    try {
      return host.descriptionRenderer(description, descriptor);
    } catch {
      return description;
    }
  return descriptor.descriptionFormat === 'markdown'
    ? formatMarkdown(description)
    : description;
}

/** The label and description of the row that has the tab stop. */
export function renderHelpPanel(
  context: GridContext,
  row: GridRow | undefined,
): TemplateResult | typeof nothing {
  if (!hasHelpPanel(context)) return nothing;
  const property = row?.kind === 'property' ? row : undefined;
  if (!property)
    return html`<div part="description" aria-live="polite">
      <p>${context.text('propertyGridDescriptionHint')}</p>
    </div>`;
  const { description } = property.descriptor;
  return html`<div part="description" aria-live="polite">
    <strong dir="auto">${property.label}</strong>
    <p dir="auto">
      ${
        description
          ? renderDescriptionText(context, description, property.descriptor)
          : context.text('propertyGridNoDescription')
      }
    </p>
  </div>`;
}
