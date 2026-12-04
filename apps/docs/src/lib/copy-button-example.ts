import type { Control, Example, Framework } from './examples.js';

type Attribute = readonly [string, string | true];

const tags: Record<Framework, string> = {
  html: 'war-copy-button',
  react: 'WarCopyButton',
  angular: 'war-copy-button-angular',
  vue: 'WarCopyButton',
  blazor: 'WarCopyButton',
};

function attribute(frame: Framework, [name, value]: Attribute): string {
  const camel = name.replace(/-([a-z])/g, (_, letter: string) =>
    letter.toUpperCase(),
  );
  const pascal = camel[0]?.toUpperCase() + camel.slice(1);
  if (frame === 'blazor') return `${pascal}="${value}"`;
  if (frame === 'react') return value === true ? camel : `${camel}="${value}"`;
  if (frame === 'angular' && value === true) return `[${camel}]="true"`;
  return value === true ? name : `${name}="${value}"`;
}

/** Markup for one framework. `extra` is appended after the element (e.g. a script wiring a function property). */
export function copyButtonSource(
  frame: Framework,
  content: string,
  attributes: readonly Attribute[] = [],
  extra = '',
): string {
  const tag = tags[frame];
  const props = attributes
    .map((entry) => ` ${attribute(frame, entry)}`)
    .join('');
  return `<${tag}${props}>${content}</${tag}>${extra ? `\n${extra}` : ''}`;
}

export function copyButtonExample(
  demo: Omit<Example, 'element' | 'status' | 'sources'>,
  source: (frame: Framework) => string,
): Example {
  return {
    ...demo,
    element: 'war-copy-button',
    status: 'experimental',
    sources: {
      html: source('html'),
      react: source('react'),
      angular: source('angular'),
      vue: source('vue'),
      blazor: source('blazor'),
    },
    async render(target, values) {
      await import('@warlockcode/warui');
      await demo.render(target, values);
    },
  };
}

/** A copy button that is wired to a live status line reporting the three events. */
export function copyButton(
  target: HTMLElement,
  label: string,
  attributes: readonly Attribute[] = [],
): HTMLElement & Record<string, unknown> {
  const doc = target.ownerDocument;
  const element = doc.createElement('war-copy-button') as HTMLElement &
    Record<string, unknown>;
  element.textContent = label;
  for (const [name, value] of attributes)
    element.setAttribute(name, value === true ? '' : value);
  const status = doc.createElement('output');
  status.setAttribute('role', 'status');
  status.textContent = 'Nothing copied yet.';
  const say = (text: string) => () => {
    status.textContent = text;
  };
  element.addEventListener('war-copy-success', (event) => {
    const { text, method } = (
      event as CustomEvent<{ text: string; method: string }>
    ).detail;
    status.textContent = `Copied ${text.length} characters (${method}).`;
  });
  element.addEventListener('war-copy-error', (event) => {
    const { reason } = (event as CustomEvent<{ reason: string }>).detail;
    status.textContent = `Not copied: ${reason}.`;
  });
  element.addEventListener('war-copy', say('Copying...'));
  target.append(element, doc.createElement('br'), status);
  return element;
}

export function choice(
  name: string,
  label: string,
  defaultValue: string,
  values: readonly string[],
): Control {
  return {
    name,
    label,
    type: 'select',
    default: defaultValue,
    options: values.map((value) => ({ value, label: value })),
  };
}

export function toggle(
  name: string,
  label: string,
  defaultValue: boolean,
): Control {
  return { name, label, type: 'checkbox', default: defaultValue };
}

export function textControl(
  name: string,
  label: string,
  defaultValue: string,
): Control {
  return { name, label, type: 'text', default: defaultValue };
}

/** A container element for placing a copy button next to other content. */
export function stage<K extends keyof HTMLElementTagNameMap>(
  target: HTMLElement,
  tag: K,
  text: string,
  style = '',
): HTMLElementTagNameMap[K] {
  const element = target.ownerDocument.createElement(tag);
  element.textContent = text;
  if (style) element.setAttribute('style', style);
  target.append(element);
  return element;
}

/** Appends a copy button (no status line) to `parent`. */
export function plainButton(
  parent: HTMLElement,
  label: string,
  attributes: readonly Attribute[] = [],
): HTMLElement {
  const element = parent.ownerDocument.createElement('war-copy-button');
  element.textContent = label;
  for (const [name, value] of attributes)
    element.setAttribute(name, value === true ? '' : value);
  parent.append(element);
  return element;
}
