import type { Control, Example, Framework } from './examples.js';

export type Attribute = readonly [string, string | true];
type Values = Readonly<Record<string, string | boolean | number>>;

export interface ElementExampleConfig {
  /** Custom element tag, for example `war-button`. */
  tag: string;
  /** Component name per framework; the Angular entry is the wrapper selector. */
  names: Readonly<Record<Framework, string>>;
}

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

/** Select control whose options are the given values. */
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

/** Checkbox control. */
export function check(
  name: string,
  label: string,
  defaultValue = false,
): Control {
  return { name, label, type: 'checkbox', default: defaultValue };
}

/** Builds the per-framework source, the live example and the element factory of one component. */
export function defineElementExample({ tag, names }: ElementExampleConfig) {
  function source(
    frame: Framework,
    content: string,
    attributes: readonly Attribute[] = [],
  ): string {
    const props = attributes
      .map((entry) => ` ${attribute(frame, entry)}`)
      .join('');
    return `<${names[frame]}${props}>${content}</${names[frame]}>`;
  }

  function example(
    demo: Omit<Example, 'element' | 'status' | 'sources'>,
    sourceOf: (frame: Framework) => string,
    live?: (frame: Framework, values: Values) => string,
  ): Example {
    const toSources = (of: (frame: Framework) => string) => ({
      html: of('html'),
      react: of('react'),
      angular: of('angular'),
      vue: of('vue'),
      blazor: of('blazor'),
    });
    return {
      ...demo,
      element: tag,
      status: 'stable',
      sources: toSources(sourceOf),
      ...(live && {
        sourcesFor: (values: Values) =>
          toSources((frame) => live(frame, values)),
      }),
      async render(target, values) {
        await import('@warlockcode/warui');
        await demo.render(target, values);
      },
    };
  }

  function create(
    doc: Document,
    content: string,
    attributes: readonly Attribute[] = [],
  ): HTMLElement {
    const element = doc.createElement(tag);
    element.textContent = content;
    for (const [name, value] of attributes)
      element.setAttribute(name, value === true ? '' : value);
    return element;
  }

  return { source, example, create };
}
