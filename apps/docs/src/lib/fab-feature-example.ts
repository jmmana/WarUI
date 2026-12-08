import type { WarFab } from '@warlockcode/warui';
import type { Attribute } from './element-example.js';
import type { Control, Example, Framework } from './examples.js';
import { fabExample, fabSource } from './fab-example.js';

export type Values = Readonly<Record<string, string | boolean | number>>;
export type Attributes = Readonly<Record<string, string | boolean | number>>;

export interface FabDemo {
  frame: HTMLElement;
  /** Adds a live `war-fab`; `false` attributes are left out. */
  mount(attributes?: Attributes, props?: Partial<WarFab>): WarFab;
  button(label: string, run: () => void): HTMLButtonElement;
  node<K extends keyof HTMLElementTagNameMap>(
    tag: K,
    text?: string,
    attributes?: Record<string, string>,
  ): HTMLElementTagNameMap[K];
  /** Appends a line to the on-page log (a polite status region). */
  log(text: string): void;
  /** Logs each of these events with its plain detail. */
  watch(element: HTMLElement, ...names: string[]): void;
}

export interface FabFeature {
  title: string;
  description: string;
  expected: string;
  controls?: readonly Control[];
  /** Attributes shown in the code sample. */
  source: Attributes;
  /** Script shown after the markup. */
  code?: string;
  render(demo: FabDemo, values: Values): void;
}

export const DIAL = [
  { id: 'mail', label: 'Mail', icon: '✉' },
  { id: 'chat', label: 'Chat', icon: '☺' },
  { id: 'call', label: 'Call', icon: '☎' },
];

const entries = (attributes: Attributes): Attribute[] =>
  Object.entries(attributes)
    .filter(([, value]) => value !== false)
    .map(([name, value]) => [name, value === true ? true : String(value)]);

function createDemo(target: HTMLElement): FabDemo {
  const doc = target.ownerDocument;
  const root = doc.createElement('div');
  const toolbar = doc.createElement('div');
  toolbar.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;';
  const frame = doc.createElement('div');
  frame.style.cssText =
    'display:flex;flex-wrap:wrap;gap:32px;align-items:flex-end;justify-content:center;min-block-size:280px;padding:32px 16px;';
  const output = doc.createElement('pre');
  output.setAttribute('role', 'status');
  output.dataset.log = '';
  output.style.cssText =
    'white-space:pre-wrap;max-block-size:10em;overflow:auto;margin:0;';
  root.append(toolbar, frame, output);
  target.append(root);
  const lines: string[] = [];
  const demo: FabDemo = {
    frame,
    mount(attributes = {}, props = {}) {
      const element = doc.createElement('war-fab') as WarFab;
      for (const [name, value] of entries({
        icon: '+',
        label: 'Compose',
        ...attributes,
      }))
        element.setAttribute(name, value === true ? '' : value);
      Object.assign(element, props);
      frame.append(element);
      return element;
    },
    button(label, run) {
      const button = doc.createElement('button');
      button.type = 'button';
      button.textContent = label;
      button.addEventListener('click', run);
      toolbar.append(button);
      return button;
    },
    node(tag, text = '', attributes = {}) {
      const element = doc.createElement(tag);
      element.textContent = text;
      for (const [name, value] of Object.entries(attributes))
        element.setAttribute(name, value);
      return element;
    },
    log(text) {
      lines.unshift(text);
      lines.length = Math.min(lines.length, 12);
      output.textContent = lines.join('\n');
    },
    watch(element, ...names) {
      for (const name of names)
        element.addEventListener(name, (event) => {
          const { detail } = event as CustomEvent<Record<string, unknown>>;
          demo.log(
            `${name} ${JSON.stringify(detail, ['id', 'open', 'reason', 'source', 'kind', 'type', 'context', 'summary'])}`,
          );
        });
    },
  };
  return demo;
}

/** Builds the docs example of one FAB feature. */
export function fabFeature(featureId: string, feature: FabFeature): Example {
  const sourceOf = (frame: Framework) => {
    const markup = fabSource(
      frame,
      '',
      entries({ icon: '+', label: 'Compose', ...feature.source }),
    );
    if (!feature.code) return markup;
    return frame === 'html'
      ? `${markup}\n<script type="module">\n  const fab = document.querySelector('war-fab');\n  ${feature.code.replaceAll('\n', '\n  ')}\n</script>`
      : `${markup}\n\n// With a reference to the element as \`fab\`:\n${feature.code}`;
  };
  return fabExample(
    {
      featureId,
      title: feature.title,
      description: feature.description,
      expectedBehavior: feature.expected,
      controls: feature.controls ?? [],
      render(target, values) {
        const defaults = Object.fromEntries(
          (feature.controls ?? []).map((item) => [item.name, item.default]),
        );
        feature.render(createDemo(target), { ...defaults, ...values });
      },
    },
    sourceOf,
  );
}
