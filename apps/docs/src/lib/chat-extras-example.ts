import type { Control, Example, Framework } from './examples.js';

export { button, status } from './chat-example.js';

type Attr = readonly [string, string | true];

const pascal = (tag: string): string =>
  tag
    .split('-')
    .map((p) => p[0]!.toUpperCase() + p.slice(1))
    .join('');

/** Markup of an extras element for one framework. */
export function extraSource(
  tag: string,
  frame: Framework,
  attributes: readonly Attr[] = [],
  extra = '',
): string {
  const name =
    frame === 'html'
      ? tag
      : frame === 'angular'
        ? `${tag}-angular`
        : pascal(tag);
  const props = attributes
    .map(([n, v]) => {
      const camel = n.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase());
      if (frame === 'blazor')
        return ` ${camel[0]!.toUpperCase()}${camel.slice(1)}="${v}"`;
      if (frame === 'react' || frame === 'vue')
        return v === true ? ` ${camel}` : ` ${camel}="${v}"`;
      return v === true ? ` ${n}` : ` ${n}="${v}"`;
    })
    .join('');
  return `<${name}${props}></${name}>${extra ? `\n${extra}` : ''}`;
}

export interface ExtraDemo {
  featureId: string;
  title: string;
  description: string;
  expectedBehavior: string;
  tag: string;
  attributes?: readonly Attr[];
  note?: string;
  controls?: readonly Control[];
  render(
    target: HTMLElement,
    values: Readonly<Record<string, string | boolean | number>>,
  ): void | Promise<void>;
}

export function extraExample(demo: ExtraDemo): Example {
  const source = (frame: Framework) =>
    extraSource(demo.tag, frame, demo.attributes ?? [], demo.note ?? '');
  return {
    featureId: demo.featureId,
    title: demo.title,
    description: demo.description,
    expectedBehavior: demo.expectedBehavior,
    element: demo.tag,
    status: 'experimental',
    controls: demo.controls ?? [],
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

/** Creates an element with properties assigned and appends it. */
export function mount<T extends HTMLElement = HTMLElement>(
  target: HTMLElement,
  tag: string,
  props: Record<string, unknown> = {},
  attributes: Record<string, string | boolean> = {},
): T {
  const el = target.ownerDocument.createElement(tag) as T;
  for (const [n, v] of Object.entries(attributes))
    if (v === true) el.setAttribute(n, '');
    else if (v !== false) el.setAttribute(n, String(v));
  Object.assign(el, props);
  target.append(el);
  return el;
}

export const sampleMessages = [
  {
    id: 'u1',
    role: 'user',
    status: 'complete',
    createdAt: 1_700_000_000_000,
    parts: [{ type: 'text', text: 'What is a web component?' }],
  },
  {
    id: 'a1',
    role: 'assistant',
    status: 'complete',
    createdAt: 1_700_000_060_000,
    parts: [
      {
        type: 'text',
        text: 'A web component is a reusable custom HTML element with encapsulated markup and styles.',
      },
    ],
  },
];
