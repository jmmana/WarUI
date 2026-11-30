import type { Control, Example, Framework } from './examples.js';

type Attribute = readonly [string, string | true];

const tags: Record<Framework, string> = {
  html: 'war-button',
  react: 'WarButton',
  angular: 'war-button-angular',
  vue: 'WarButton',
  blazor: 'WarButton',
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

export function buttonSource(
  frame: Framework,
  content: string,
  attributes: readonly Attribute[] = [],
): string {
  const tag = tags[frame];
  const props = attributes
    .map((entry) => ` ${attribute(frame, entry)}`)
    .join('');
  return `<${tag}${props}>${content}</${tag}>`;
}

export function buttonExample(
  demo: Omit<Example, 'element' | 'status' | 'sources'>,
  source: (frame: Framework) => string,
): Example {
  return {
    ...demo,
    element: 'war-button',
    status: 'stable',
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

export function button(
  doc: Document,
  label: string,
  attributes: readonly Attribute[] = [],
): HTMLElement {
  const element = doc.createElement('war-button');
  element.textContent = label;
  for (const [name, value] of attributes)
    element.setAttribute(name, value === true ? '' : value);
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
