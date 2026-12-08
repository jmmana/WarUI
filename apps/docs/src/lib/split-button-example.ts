import type { WarDropdownItem, WarSplitButton } from '@warlockcode/warui';
import {
  choice,
  defineElementExample,
  type Attribute,
} from './element-example.js';

const { source, example, create } = defineElementExample({
  tag: 'war-split-button',
  names: {
    html: 'war-split-button',
    react: 'WarSplitButton',
    angular: 'war-split-button-angular',
    vue: 'WarSplitButton',
    blazor: 'WarSplitButton',
  },
});

export const publishItems: readonly WarDropdownItem[] = [
  { id: 'publish', label: 'Save and publish', icon: '↗' },
  { id: 'template', label: 'Save as template', icon: '+' },
  { id: 'discard', label: 'Discard draft', icon: '×', destructive: true },
];

export interface SplitDemo {
  split: WarSplitButton;
  stage: HTMLElement;
  doc: Document;
  log(text: string): void;
  button(label: string, onClick: () => void): HTMLButtonElement;
  /** Creates another split button with the same entries. */
  another(attributes?: Record<string, string>): WarSplitButton;
  el(
    tag: string,
    text?: string,
    attributes?: Record<string, string>,
  ): HTMLElement;
}

export interface SplitExtras {
  attributes?: readonly Attribute[];
  setup?: (demo: SplitDemo) => void;
  code?: string;
}

const EVENTS = [
  'war-click',
  'war-toggle',
  'war-open',
  'war-close',
  'war-select',
  'war-action-error',
  'war-blocked',
];

/** Live example of one feature, with an event log and a theme switch. */
export function warSplitButtonExample(
  featureId: string,
  title: string,
  description: string,
  extras: SplitExtras = {},
) {
  const attributes: readonly Attribute[] = [
    ['label', 'Save draft'],
    ...(extras.attributes ?? []),
  ];
  return example(
    {
      featureId,
      title,
      description,
      expectedBehavior: description,
      controls: [choice('theme', 'Theme', 'auto', ['auto', 'light', 'dark'])],
      render(target, values) {
        if (values.theme === 'light' || values.theme === 'dark')
          target.setAttribute('data-war-theme', values.theme);
        else target.removeAttribute('data-war-theme');
        const doc = target.ownerDocument;
        const stage = doc.createElement('div');
        stage.style.cssText =
          'display:flex;flex-wrap:wrap;gap:.75rem;align-items:flex-start;align-content:flex-start;justify-content:center;min-block-size:18rem;padding:1rem';
        const output = doc.createElement('output');
        output.setAttribute('data-log', '');
        output.style.cssText =
          'display:block;white-space:pre-wrap;min-block-size:5rem';
        const lines: string[] = [];
        const log = (text: string) => {
          lines.push(text);
          output.textContent = lines.slice(-5).join('\n');
        };
        const el: SplitDemo['el'] = (tag, text = '', attrs = {}) => {
          const node = doc.createElement(tag);
          node.textContent = text;
          for (const [name, value] of Object.entries(attrs))
            node.setAttribute(name, value);
          return node;
        };
        const another: SplitDemo['another'] = (extra = {}) => {
          const split = create(doc, '', [
            ...attributes,
            ...Object.entries(extra),
          ]) as WarSplitButton;
          split.items = publishItems.map((item) => ({ ...item }));
          for (const type of EVENTS)
            split.addEventListener(type, (event) => {
              const { item, ...detail } =
                (event as CustomEvent<Record<string, unknown> | undefined>)
                  .detail ?? {};
              void item;
              log(`${type} ${JSON.stringify(detail)}`);
            });
          stage.append(split);
          return split;
        };
        const split = another();
        target.replaceChildren(stage, output);
        const button = (label: string, onClick: () => void) => {
          const node = el('button', label, {
            type: 'button',
          }) as HTMLButtonElement;
          node.addEventListener('click', onClick);
          stage.append(node);
          return node;
        };
        extras.setup?.({ split, stage, doc, log, button, another, el });
      },
    },
    (frame) => {
      const markup = source(frame, '', attributes);
      return extras.code
        ? `${markup}\n\n// split is the war-split-button element\n${extras.code}`
        : markup;
    },
  );
}
