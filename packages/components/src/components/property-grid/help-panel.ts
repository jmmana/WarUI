/** The panel that explains the active row. */
import { html, nothing, type TemplateResult } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import { handleHelpKey, renderPanelFrame } from './panel-frame.js';
import { renderPanelValidation } from './panel-validation.js';
import { getPanelSizes, isPanelCollapsed } from './panel-state.js';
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
  const isTitled =
    !!description?.trim() || options.showTitleWhenEmpty !== false;
  const heading = HEADINGS[(options.headingLevel ?? 3) - 1]!;
  const checks = renderPanelValidation(context, row);
  const isBelow = options.validationPlacement === 'below';
  return html`${isTitled ? heading(row.label) : nothing}
  ${isBelow ? nothing : checks} ${renderPanelText(context, row)}
  ${isBelow ? checks : nothing}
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
  if (!description?.trim()) {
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
  const { host } = context;
  const options = host.descriptionPanel ?? {};
  const isFramed = !!(options.resizable || options.collapsible);
  const isSized = !!(options.resizable || options.size !== undefined);
  const side = host.helpPanelPosition === 'right' ? 'inlineSize' : 'blockSize';
  // A set size also lifts the default cap of the panel.
  const cap = side === 'blockSize' ? 'maxBlockSize' : 'maxInlineSize';
  const panel = html`<div
    part="description"
    role="region"
    id=${isFramed ? 'help-panel' : nothing}
    aria-label=${context.text('propertyGridDescriptionPanel')}
    style=${
      isSized
        ? styleMap({ [side]: `${getPanelSizes(host).size}px`, [cap]: 'none' })
        : nothing
    }
    ?hidden=${isPanelCollapsed(host)}
    @keydown=${(event: KeyboardEvent) => handleHelpKey(context, event)}
    @focusout=${(event: FocusEvent) => {
      const region = event.currentTarget as HTMLElement;
      if (!region.contains(event.relatedTarget as Node | null))
        region.removeAttribute('tabindex');
    }}
  >
    ${renderPanelBody(context, row)}
  </div>`;
  if (!isFramed) return panel;
  const title = row?.kind === 'property' && !isUnfocused(host) ? row.label : '';
  return renderPanelFrame(context, title, panel);
}
