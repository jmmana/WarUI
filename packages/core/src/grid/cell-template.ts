import { inspectGridUrl, type GridLinkColumnOptions } from './link-column.js';
import { resolveFieldPath } from './field-path.js';
import { renderGridCellText, renderValue } from './renderer.js';

export interface GridFieldBinding {
  readonly field: string;
}
export type GridTemplateValue = string | number | boolean | GridFieldBinding;
export interface GridCellTemplate {
  readonly tag: string;
  readonly bind?: GridTemplateValue;
  readonly attrs?: Readonly<Record<string, GridTemplateValue>>;
  readonly styles?: Readonly<Record<string, GridTemplateValue>>;
  readonly children?: readonly GridCellTemplate[];
}

const tags = new Set([
  'a',
  'img',
  'b',
  'code',
  'em',
  'i',
  'small',
  'span',
  'strong',
  'sub',
  'sup',
]);
const attributes = new Set([
  'class',
  'dir',
  'lang',
  'role',
  'title',
  'aria-description',
  'aria-hidden',
  'aria-label',
  'aria-live',
]);
const properties = new Set([
  'background-color',
  'color',
  'font-weight',
  'font-style',
  'text-decoration-color',
  'white-space',
]);

function validate(descriptor: GridCellTemplate, depth = 0): void {
  if (typeof descriptor !== 'object' || descriptor === null) {
    throw new TypeError(
      'String cell templates are unsupported. Use an element descriptor.',
    );
  }
  if (depth >= 32)
    throw new RangeError(
      'Cell templates cannot be nested more than 32 levels.',
    );
  if (!tags.has(descriptor.tag))
    throw new TypeError(`Unsupported cell template tag: ${descriptor.tag}.`);
  for (const attribute of Object.keys(descriptor.attrs ?? {})) {
    if (
      !attributes.has(attribute) &&
      !(descriptor.tag === 'a' && attribute === 'href') &&
      !(
        descriptor.tag === 'img' &&
        (attribute === 'src' || attribute === 'alt')
      )
    )
      throw new TypeError(`Unsupported cell template attribute: ${attribute}.`);
  }
  for (const property of Object.keys(descriptor.styles ?? {})) {
    if (!properties.has(property))
      throw new TypeError(`Unsupported cell template style: ${property}.`);
  }
  for (const child of descriptor.children ?? []) validate(child, depth + 1);
}

function snapshot(descriptor: GridCellTemplate): GridCellTemplate {
  const copy = (value: GridTemplateValue): GridTemplateValue =>
    typeof value === 'object' ? { field: value.field } : value;
  const copyValues = (values: Readonly<Record<string, GridTemplateValue>>) =>
    Object.fromEntries(
      Object.entries(values).map(([name, value]) => [name, copy(value)]),
    );
  return {
    tag: descriptor.tag,
    ...(descriptor.bind !== undefined && { bind: copy(descriptor.bind) }),
    ...(descriptor.attrs && { attrs: copyValues(descriptor.attrs) }),
    ...(descriptor.styles && { styles: copyValues(descriptor.styles) }),
    ...(descriptor.children && { children: descriptor.children.map(snapshot) }),
  };
}

export function createGridCellTemplate(
  descriptor: GridCellTemplate,
  options: GridLinkColumnOptions = {},
) {
  validate(descriptor);
  const template = snapshot(descriptor);
  return (document: Document, row: object): HTMLElement => {
    const read = (value: GridTemplateValue): string =>
      String(
        renderValue(
          typeof value === 'object'
            ? resolveFieldPath(row, value.field)
            : value,
        ) ?? '',
      );
    function render(node: GridCellTemplate): HTMLElement {
      const element = document.createElement(node.tag);
      if (node.bind !== undefined) renderGridCellText(element, read(node.bind));
      for (const [name, value] of Object.entries(node.attrs ?? {})) {
        const text = read(value);
        if (name === 'href' || name === 'src') {
          const decision = inspectGridUrl(
            text,
            document.baseURI,
            options.urlPolicy,
          );
          if (
            decision.allowed &&
            (name === 'href' ||
              ['http:', 'https:'].includes(decision.url.protocol))
          ) {
            element.setAttribute(name, decision.url.href);
          } else
            options.onUrlBlocked?.({
              value: text,
              reason: decision.allowed ? 'protocol' : decision.reason,
            });
        } else element.setAttribute(name, text);
      }
      for (const [name, value] of Object.entries(node.styles ?? {})) {
        element.style.setProperty(name, read(value));
      }
      for (const child of node.children ?? []) element.append(render(child));
      return element;
    }
    return render(template);
  };
}
