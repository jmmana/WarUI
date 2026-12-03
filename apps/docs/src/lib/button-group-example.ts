import { check, choice, defineElementExample } from './element-example.js';

const { source, example, create } = defineElementExample({
  tag: 'war-button-group',
  names: {
    html: 'war-button-group',
    react: 'WarButtonGroup',
    angular: 'war-button-group-angular',
    vue: 'WarButtonGroup',
    blazor: 'WarButtonGroup',
  },
});

export { check, choice };
export const buttonGroupSource = source;
export const buttonGroupExample = example;
export const buttonGroup = create;

type Attribute = readonly [string, string | true];

/** Creates a `war-button` child with a label. */
export function groupButton(
  doc: Document,
  text: string,
  attributes: readonly Attribute[] = [],
): HTMLElement {
  const el = doc.createElement('war-button');
  el.textContent = text;
  for (const [name, value] of attributes)
    el.setAttribute(name, value === true ? '' : value);
  return el;
}

/** Builds a group with one button per label. */
export function groupOf(
  doc: Document,
  labels: readonly string[],
  attributes: readonly Attribute[] = [],
): HTMLElement {
  const group = buttonGroup(doc, '', attributes);
  group.append(...labels.map((text) => groupButton(doc, text)));
  return group;
}

/** Source of a group with `war-button` children for each framework. */
export function groupSource(
  frame: Parameters<typeof source>[0],
  labels: readonly string[],
  attributes: readonly Attribute[] = [],
): string {
  const tag = frame === 'angular' ? 'war-button-angular' : frame === 'react' || frame === 'vue' || frame === 'blazor' ? 'WarButton' : 'war-button';
  const inner = labels.map((text) => `  <${tag}>${text}</${tag}>`).join('\n');
  return source(frame, `\n${inner}\n`, attributes);
}

/** Adds `value` as an attribute when it is a non-empty string or `true`. */
export function when(
  name: string,
  value: string | boolean | number | undefined,
): Attribute[] {
  if (value === true) return [[name, true]];
  if (typeof value === 'number') return [[name, String(value)]];
  return typeof value === 'string' && value !== '' && value !== 'false'
    ? [[name, value]]
    : [];
}

/** A button with its own value, shown as `[label, value]`. */
export type ValuedButton = readonly [label: string, value: string];

/** Builds a group whose buttons carry a `value` separate from their label. */
export function valuedGroup(
  doc: Document,
  items: readonly ValuedButton[],
  attributes: readonly Attribute[] = [],
): HTMLElement {
  const group = buttonGroup(doc, '', attributes);
  group.append(
    ...items.map(([text, value]) => groupButton(doc, text, [['value', value]])),
  );
  return group;
}

/** Source of a group with valued `war-button` children for each framework. */
export function valuedSource(
  frame: Parameters<typeof source>[0],
  items: readonly ValuedButton[],
  attributes: readonly Attribute[] = [],
): string {
  const tag =
    frame === 'angular'
      ? 'war-button-angular'
      : frame === 'html'
        ? 'war-button'
        : 'WarButton';
  const attribute = frame === 'blazor' ? 'Value' : 'value';
  const inner = items
    .map(([text, value]) => `  <${tag} ${attribute}="${value}">${text}</${tag}>`)
    .join('\n');
  return source(frame, `\n${inner}\n`, attributes);
}

/** Appends a live read-out of the group's value and returns the group. */
export function withReadout(
  doc: Document,
  target: HTMLElement,
  group: HTMLElement,
): HTMLElement {
  const out = doc.createElement('output');
  out.style.display = 'block';
  out.style.marginBlockStart = '0.5rem';
  const show = (): void => {
    const values = (group as unknown as { selectedValues?: readonly unknown[] })
      .selectedValues;
    out.textContent = `Selected: ${JSON.stringify(values ?? [])}`;
  };
  // Controlled groups change after the host reacts, so also refresh after a click.
  group.addEventListener('click', () => setTimeout(show, 0));
  for (const name of ['war-change', 'war-action'])
    group.addEventListener(name, (event) => {
      if (name === 'war-action') {
        const detail = (event as CustomEvent<{ value: unknown }>).detail;
        out.textContent = `Last action: ${JSON.stringify(detail.value)}`;
      } else show();
    });
  show();
  target.append(group, out);
  return group;
}
