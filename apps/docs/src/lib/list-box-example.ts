import type { WarListBox } from '@warlockcode/warui';
import {
  choice,
  defineElementExample,
  type Attribute,
} from './element-example.js';

const { source, example, create } = defineElementExample({
  tag: 'war-list-box',
  names: {
    html: 'war-list-box',
    react: 'WarListBox',
    angular: 'war-list-box-angular',
    vue: 'WarListBox',
    blazor: 'WarListBox',
  },
});

export interface ListBoxDemo {
  s: WarListBox;
  stage: HTMLElement;
  doc: Document;
  log(text: unknown): void;
  button(label: string, onClick: () => unknown): HTMLButtonElement;
  el(
    tag: string,
    text?: string,
    attributes?: Record<string, string>,
  ): HTMLElement;
  /** Another real list box next to the first one. */
  make(attributes?: Record<string, string>): WarListBox;
}

export interface ListBoxExtras {
  attributes?: readonly Attribute[];
  setup?: (demo: ListBoxDemo) => unknown;
  code?: string;
}

const EVENTS = [
  'war-change',
  'war-activate',
  'war-reorder',
  'war-transfer',
  'war-action',
  'war-run',
  'war-toggle',
  'war-open',
  'war-invalid',
  'war-error',
];

const fruits = () => [
  { value: 'apple', text: 'Apple', family: 'Pome', color: 'Red' },
  { value: 'banana', text: 'Banana', family: 'Tropical', color: 'Yellow' },
  { value: 'cherry', text: 'Cherry', family: 'Stone', color: 'Red' },
  { value: 'mango', text: 'Mango', family: 'Tropical', color: 'Yellow' },
  { value: 'peach', text: 'Peach', family: 'Stone', color: 'Yellow' },
  { value: 'pear', text: 'Pear', family: 'Pome', color: 'Green' },
];

/** Live example of one feature, with an event log and a theme switch. */
export function warListBoxExample(
  featureId: string,
  title: string,
  description: string,
  extras: ListBoxExtras = {},
) {
  const attributes = extras.attributes ?? [['label', 'Fruit']];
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
          output.textContent = lines.slice(-8).join('\n');
        };
        const el: ListBoxDemo['el'] = (tag, text = '', attrs = {}) => {
          const node = doc.createElement(tag);
          node.textContent = text;
          for (const [name, value] of Object.entries(attrs))
            node.setAttribute(name, value);
          return node;
        };
        const watch = (node: HTMLElement) => {
          for (const type of EVENTS)
            node.addEventListener(type, (event) => {
              const detail = (event as CustomEvent<Record<string, unknown>>)
                .detail;
              log(
                `${type} ${JSON.stringify(detail?.['value'] ?? detail?.['id'] ?? detail?.['order'] ?? detail?.['values'] ?? detail?.['errors'])}`,
              );
            });
        };
        const make: ListBoxDemo['make'] = (attrs = {}) => {
          const node = create(doc, '', Object.entries(attrs)) as WarListBox;
          watch(node);
          stage.append(node);
          return node;
        };
        const s = create(doc, '', attributes) as WarListBox;
        s.items = fruits();
        watch(s);
        stage.append(s);
        target.replaceChildren(stage, output);
        const button: ListBoxDemo['button'] = (label, onClick) => {
          const node = el('button', label, {
            type: 'button',
          }) as HTMLButtonElement;
          node.addEventListener('click', () => void onClick());
          stage.append(node);
          return node;
        };
        await extras.setup?.({ s, stage, doc, log, button, el, make });
      },
    },
    (frame) => {
      const markup = source(frame, '', attributes);
      return extras.code
        ? `${markup}\n\n// s is the war-list-box element\n${extras.code}`
        : markup;
    },
  );
}
