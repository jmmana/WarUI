/** The panel that explains the active row. */
import { html, nothing, type TemplateResult } from 'lit';
import { formatPath } from './object-path.js';
import { handleDescriptionNews, isUnfocused } from './description-focus.js';
import {
  isRichHelp,
  renderDescriptionText,
  renderLearnMore,
} from './help-text.js';
import type { GridRow, PropertyRow } from './property-row.js';
import type { GridContext } from './features/grid.js';

/** True unless `showHelpPanel` or `hideDescription` take the panel away. */
export const hasHelpPanel = ({ host }: GridContext): boolean =>
  host.showHelpPanel !== false &&
  !host.hideDescription &&
  host.descriptionPanel?.visible !== false;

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
  const path = formatPath(row.path, host.pathSyntax);
  const isTitled = !!description || options.showTitleWhenEmpty !== false;
  const heading = HEADINGS[(options.headingLevel ?? 3) - 1]!;
  return html`${isTitled ? heading(row.label) : nothing}
  ${renderPanelText(context, row)}
  ${renderLearnMore(context, {
    id: path,
    label: row.label,
    category: row.descriptor.category ?? '',
    descriptor: row.descriptor,
  })}`;
}

/** The description of a row, or the text that says it has none. */
function renderPanelText(context: GridContext, row: PropertyRow): unknown {
  const { host, text } = context;
  const { descriptor } = row;
  const { description } = descriptor;
  const options = host.descriptionPanel ?? {};
  if (!description) {
    const empty =
      options.emptyDescriptionText ?? text('propertyGridNoDescription');
    return html`<p dir="auto">${empty}</p>`;
  }
  const content = renderDescriptionText(context, {
    id: formatPath(row.path, host.pathSyntax),
    description,
    descriptor,
    level: options.headingLevel,
  });
  if (isRichHelp(context, descriptor))
    return html`<div part="description-text" dir="auto">${content}</div>`;
  // No space around the text: its line breaks may be shown.
  const part = host.help?.format === 'plain' ? 'description-lines' : nothing;
  return html`<p part=${part} dir="auto">${content}</p>`;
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
