/** The panel that explains the active row. */
import { html, nothing, type TemplateResult } from 'lit';
import { handleDescriptionNews, isUnfocused } from './description-focus.js';
import { formatMarkdown } from './format-description.js';
import type { WarPropertyDescriptor } from './property-grid-types.js';
import type { GridRow } from './property-row.js';
import type { GridContext } from './features/grid.js';

/** True unless `showHelpPanel` or `hideDescription` take the panel away. */
export const hasHelpPanel = ({ host }: GridContext): boolean =>
  host.showHelpPanel !== false &&
  !host.hideDescription &&
  host.descriptionPanel?.visible !== false;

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

/**
 * One template for each level, so that lit keeps the element between drawings
 * and only changes its text.
 */
const HEADINGS = [
  (text: string) => html`<h1 dir="auto">${text}</h1>`,
  (text: string) => html`<h2 dir="auto">${text}</h2>`,
  (text: string) => html`<h3 dir="auto">${text}</h3>`,
  (text: string) => html`<h4 dir="auto">${text}</h4>`,
  (text: string) => html`<h5 dir="auto">${text}</h5>`,
  (text: string) => html`<h6 dir="auto">${text}</h6>`,
];

/** What the panel holds: a property, or what stands for none. */
function renderPanelBody(
  context: GridContext,
  row: GridRow | undefined,
): unknown {
  const { host, text } = context;
  const options = host.descriptionPanel ?? {};
  if (row?.kind !== 'property' || isUnfocused(host)) {
    const hint = options.placeholderText ?? text('propertyGridDescriptionHint');
    return html`<p part="description-placeholder">${hint}</p>`;
  }
  const { description } = row.descriptor;
  const isTitled = !!description || options.showTitleWhenEmpty !== false;
  return html`${
      isTitled ? HEADINGS[(options.headingLevel ?? 3) - 1]!(row.label) : nothing
    }
    <p dir="auto">
      ${
        description
          ? renderDescriptionText(context, description, row.descriptor)
          : (options.emptyDescriptionText ?? text('propertyGridNoDescription'))
      }
    </p>`;
}

/** The label and description of the focused row. */
export function renderHelpPanel(
  context: GridContext,
  row: GridRow | undefined,
): TemplateResult | typeof nothing {
  handleDescriptionNews(context, row?.kind === 'property' ? row : undefined);
  if (!hasHelpPanel(context)) return nothing;
  return html`<div
    part="description"
    role="region"
    aria-label=${context.text('propertyGridDescriptionPanel')}
  >
    ${renderPanelBody(context, row)}
  </div>`;
}
