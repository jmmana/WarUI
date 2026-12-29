/** A help text as its format draws it, and the link to its documentation. */
import { html, nothing, render } from 'lit';
import { guard } from 'lit/directives/guard.js';
import { isLinkable, renderHelpLink, setHelpLinks } from './help-link.js';
import { getWords } from './help-words.js';
import { devWarn } from '../../base/dev-warn.js';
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

/** The nodes of a description in its format. */
function createText(
  context: GridContext,
  { id, description, descriptor, level = 3, isInline }: HelpText,
): unknown {
  const { host } = context;
  if (isHtmlHelp(context, descriptor)) {
    const { nodes, removed } = parseHelpHtml(description, host.help);
    handleRemoved(context, id, removed);
    return setHelpLinks(context, id, nodes);
  }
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

/** A description as `descriptionRenderer`, or its format, draws it. */
export function renderDescriptionText(
  context: GridContext,
  text: HelpText,
): unknown {
  const { host } = context;
  const { id, description, descriptor, level, isInline } = text;
  if (host.descriptionRenderer)
    try {
      return host.descriptionRenderer(description, descriptor);
    } catch {
      return description;
    }
  if (!isRichHelp(context, descriptor)) return description;
  // Read again only when something it depends on is not what it was.
  return guard(
    [
      id,
      description,
      descriptor.descriptionFormat,
      level,
      isInline,
      host.help,
      context.locale,
    ],
    () => createText(context, text),
  );
}

/** The words of a description as it is drawn, for screen readers. */
export function getPlainDescription(
  context: GridContext,
  description: string,
  descriptor: WarPropertyDescriptor,
): string {
  const { host } = context;
  if (!host.descriptionRenderer) {
    if (isHtmlHelp(context, descriptor))
      return getWords(parseHelpHtml(description, host.help).nodes);
    if (!isRichHelp(context, descriptor)) return description;
  }
  const content = renderDescriptionText(context, {
    id: '',
    description,
    descriptor,
  });
  // A node of the app is read where it is: drawing it here would move it.
  if (content instanceof Node) return getWords([content]);
  const box = document.createElement('div');
  render(content, box);
  return getWords([box]);
}

/** The address of the documentation of a property, when it can be linked. */
function getDocAddress(
  { host }: GridContext,
  { id, category, descriptor }: LearnMore,
): string | undefined {
  let address = descriptor.docUrl;
  try {
    address ??= host.help?.docUrlBuilder?.({ id, category });
  } catch {
    devWarn(host.localName, `docUrlBuilder failed for "${id}".`);
    return undefined;
  }
  if (!address) return undefined;
  if (isLinkable(host, address)) return address;
  devWarn(host.localName, `the docUrl of "${id}" cannot be linked.`);
  return undefined;
}

interface LearnMore {
  readonly id: string;
  readonly label: string;
  readonly category: string;
  readonly descriptor: WarPropertyDescriptor;
}

/** `Learn more`, when the property or the builder has a usable address. */
export function renderLearnMore(
  context: GridContext,
  property: LearnMore,
): unknown {
  const { host, text } = context;
  const address = getDocAddress(context, property);
  if (!address) return nothing;
  const content = html`${
      host.help?.learnMoreLabel ?? text('propertyGridLearnMore')
    }<span class="hidden"> (${property.label})</span>`;
  return html`<p part="learn-more">
    ${renderHelpLink(context, property.id, address, content)}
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
