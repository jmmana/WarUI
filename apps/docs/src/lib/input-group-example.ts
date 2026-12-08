import type { WarInputGroup } from '@warlockcode/warui';
import {
  choice,
  defineElementExample,
  type Attribute,
} from './element-example.js';

const { source, example, create } = defineElementExample({
  tag: 'war-input-group',
  names: {
    html: 'war-input-group',
    react: 'WarInputGroup',
    angular: 'war-input-group-angular',
    vue: 'WarInputGroup',
    blazor: 'WarInputGroup',
  },
});

export interface InputGroupDemo {
  g: WarInputGroup;
  stage: HTMLElement;
  doc: Document;
  log(text: unknown): void;
  button(label: string, onClick: () => unknown): HTMLButtonElement;
  el(
    tag: string,
    text?: string,
    attributes?: Record<string, string>,
  ): HTMLElement;
  /** Another real group next to the first one. */
  group(attributes?: Record<string, string>): WarInputGroup;
}

export interface InputGroupExtras {
  attributes?: readonly Attribute[];
  setup?: (demo: InputGroupDemo) => unknown;
  code?: string;
}

const EVENTS = [
  'war-change',
  'war-action',
  'war-icon-click',
  'war-complete',
  'war-range-change',
  'war-toggle-change',
  'war-locale-change',
  'war-error',
];

/** Live example of one feature, with an event log and a theme switch. */
export function warInputGroupExample(
  featureId: string,
  title: string,
  description: string,
  extras: InputGroupExtras = {},
) {
  const attributes = extras.attributes ?? [['label', 'Field']];
  return example(
    {
      featureId,
      title,
      description,
      expectedBehavior: description,
      controls: [choice('theme', 'Theme', 'auto', ['auto', 'light', 'dark'])],
      async render(target, values) {
        if (values.theme === 'light' || values.theme === 'dark')
          target.setAttribute('data-war-theme', values.theme);
        else target.removeAttribute('data-war-theme');
        const doc = target.ownerDocument;
        const stage = doc.createElement('div');
        stage.style.cssText =
          'display:flex;flex-direction:column;gap:.75rem;align-items:flex-start;min-block-size:12rem;padding:1rem';
        const output = doc.createElement('output');
        output.setAttribute('data-log', '');
        output.style.cssText =
          'display:block;white-space:pre-wrap;min-block-size:5rem';
        const lines: string[] = [];
        const log = (text: unknown) => {
          lines.push(typeof text === 'string' ? text : JSON.stringify(text));
          output.textContent = lines.slice(-6).join('\n');
        };
        const el: InputGroupDemo['el'] = (tag, text = '', attrs = {}) => {
          const node = doc.createElement(tag);
          node.textContent = text;
          for (const [name, value] of Object.entries(attrs))
            node.setAttribute(name, value);
          return node;
        };
        const group: InputGroupDemo['group'] = (attrs = {}) => {
          const node = create(doc, '', Object.entries(attrs)) as WarInputGroup;
          stage.append(node);
          return node;
        };
        const g = create(doc, '', attributes) as WarInputGroup;
        for (const type of EVENTS)
          g.addEventListener(type, (event) =>
            log(
              `${type} ${JSON.stringify((event as CustomEvent<unknown>).detail)}`,
            ),
          );
        stage.append(g);
        target.replaceChildren(stage, output);
        const button: InputGroupDemo['button'] = (label, onClick) => {
          const node = el('button', label, {
            type: 'button',
          }) as HTMLButtonElement;
          node.addEventListener('click', () => void onClick());
          stage.append(node);
          return node;
        };
        await extras.setup?.({ g, stage, doc, log, button, el, group });
      },
    },
    (frame) => {
      const markup = source(frame, '', attributes);
      return extras.code
        ? `${markup}\n\n// g is the war-input-group element\n${extras.code}`
        : markup;
    },
  );
}
