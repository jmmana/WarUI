/** A help text as its format draws it, and the link to its documentation. */
import { html, nothing, render } from 'lit';
import { guard } from 'lit/directives/guard.js';
import { renderHelpLink, setHelpLinks } from './help-link.js';
import { formatBlocks, formatInline } from './help-markdown.js';
import { parseHelpHtml } from './help-sanitize.js';
import type { WarPropertyMarkdownFeature } from './help-types.js';
import type { WarPropertyDescriptor } from './property-grid-types.js';
import type { PropertyRow } from './property-rows.js';
import { formatPath } from './object-path.js';
import { getDescriptionId } from './row-ids.js';
import type { GridContext } from './features/grid.js';

const FEATURES: readonly WarPropertyMarkdownFeature[] = [
  'emphasis',
  'code',
  'links',
];

export interface HelpText {
  readonly id: string;
  readonly description: string;
  readonly descriptor: WarPropertyDescriptor;
  /** The level of the heading above the text. */
  readonly level?: number;
  /** A tooltip keeps to what fits in a line. */
  readonly isInline?: boolean;
}

/** What was already reported as removed, for each grid. */
const reported = new WeakMap<object, Set<string>>();

/** Says once what was taken out of the help of a property. */
function handleRemoved(
  { host, emit }: GridContext,
  id: string,
  removed: readonly string[],
): void {
  if (!removed.length) return;
  const key = `${id}\n${removed.join()}`;
  const done = reported.get(host) ?? new Set<string>();
  reported.set(host, done);
  if (done.has(key)) return;
  done.add(key);
  // After the drawing, so a listener may change the grid.
  queueMicrotask(() => emit('content-sanitized', { path: id, removed }));
}

/** True when the description is read as HTML. */
export const isHtmlHelp = (
  { host }: GridContext,
  { descriptionFormat }: WarPropertyDescriptor,
): boolean =>
  host.help?.allowHtml === true &&
  (descriptionFormat ?? host.help.format) !== 'markdown';

/** True when the text is drawn as elements of its own. */
export function isRichHelp(
  context: GridContext,
  descriptor: WarPropertyDescriptor,
): boolean {
  const { host } = context;
  if (host.descriptionRenderer) return false;
  return (
    isHtmlHelp(context, descriptor) ||
    (descriptor.descriptionFormat ?? host.help?.format) === 'markdown'
  );
}

/** A description as `descriptionRenderer`, or its format, draws it. */
export function renderDescriptionText(
  context: GridContext,
  { id, description, descriptor, level = 3, isInline }: HelpText,
): unknown {
  const { host } = context;
  if (host.descriptionRenderer)
    try {
      return host.descriptionRenderer(description, descriptor);
    } catch {
      return description;
    }
  if (isHtmlHelp(context, descriptor))
    return guard([description, descriptor.descriptionFormat, host.help], () => {
      const { nodes, removed } = parseHelpHtml(description, host.help);
      handleRemoved(context, id, removed);
      return setHelpLinks(context, id, nodes);
    });
  if ((descriptor.descriptionFormat ?? host.help?.format) !== 'markdown')
    return description;
  const options = {
    features: new Set(host.help?.markdownFeatures ?? FEATURES),
    level,
    renderLink: (address: string, content: unknown) =>
      renderHelpLink(context, id, address, content),
  };
  return isInline
    ? formatInline(description, options)
    : formatBlocks(description, options);
}

/** The words of a description as it is drawn, for screen readers. */
export function getPlainDescription(
  context: GridContext,
  description: string,
  descriptor: WarPropertyDescriptor,
): string {
  if (isHtmlHelp(context, descriptor) && !context.host.descriptionRenderer)
    return parseHelpHtml(description, context.host.help)
      .nodes.map((node) => node.textContent)
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim();
  if (!isRichHelp(context, descriptor) && !context.host.descriptionRenderer)
    return description;
  const content = renderDescriptionText(context, {
    id: '',
    description,
    descriptor,
  });
  // A node of the app is read where it is: drawing it here would move it.
  if (content instanceof Node) return content.textContent ?? '';
  const box = document.createElement('div');
  render(content, box);
  return box.textContent.replace(/\s+/g, ' ').trim();
}

/** `Learn more`, when the property or the builder has an address. */
export function renderLearnMore(
  context: GridContext,
  {
    id,
    label,
    category,
    descriptor,
  }: {
    readonly id: string;
    readonly label: string;
    readonly category: string;
    readonly descriptor: WarPropertyDescriptor;
  },
): unknown {
  const { host, text } = context;
  let address = descriptor.docUrl;
  try {
    address ??= host.help?.docUrlBuilder?.({ id, category });
  } catch {
    return nothing;
  }
  if (!address) return nothing;
  const content = html`${
      host.help?.learnMoreLabel ?? text('propertyGridLearnMore')
    }<span class="hidden"> (${label})</span>`;
  return html`<p part="learn-more">
    ${renderHelpLink(context, id, address, content)}
  </p>`;
}

/** The description of a row, for its editor and for the tooltip. */
export function renderRowDescription(
  context: GridContext,
  row: PropertyRow,
): unknown {
  const { description } = row.descriptor;
  if (!description) return nothing;
  const tip = context.host.showDescriptionTooltips;
  return html`<span class="hidden" id=${getDescriptionId(row)}
      >${guard(
        [
          description,
          row.descriptor.descriptionFormat,
          context.host.descriptionRenderer,
          context.host.help,
        ],
        () => getPlainDescription(context, description, row.descriptor),
      )}</span
    >${
      tip
        ? html`<span class="tip" role="tooltip" popover="manual"
            >${renderDescriptionText(context, {
              id: formatPath(row.path, context.host.pathSyntax),
              description,
              descriptor: row.descriptor,
              isInline: true,
            })}</span
          >`
        : nothing
    }`;
}
