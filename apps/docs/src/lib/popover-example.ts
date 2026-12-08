import type { WarPopover } from '@warlockcode/warui';
import {
  choice,
  defineElementExample,
  type Attribute,
} from './element-example.js';

const { source, example, create } = defineElementExample({
  tag: 'war-popover',
  names: {
    html: 'war-popover',
    react: 'WarPopover',
    angular: 'war-popover-angular',
    vue: 'WarPopover',
    blazor: 'WarPopover',
  },
});

export interface PopoverDemo {
  pop: WarPopover;
  /** The button in the trigger slot. */
  anchor: HTMLButtonElement;
  stage: HTMLElement;
  doc: Document;
  /** Writes a line to the visible log. */
  log(text: string): void;
  /** Adds a button under the popover. */
  button(label: string, onClick: () => void): HTMLButtonElement;
  /** Creates an element with text and attributes. */
  el(
    tag: string,
    text?: string,
    attributes?: Record<string, string>,
  ): HTMLElement;
}

export interface PopoverExtras {
  attributes?: readonly Attribute[];
  setup?: (demo: PopoverDemo) => void;
  /** Script shown next to the markup. */
  code?: string;
}

const EVENTS = [
  'war-open-change',
  'war-blocked',
  'war-action',
  'war-select',
  'war-confirm',
  'war-cancel',
  'war-change',
  'war-step',
  'war-error',
  'war-announce',
];

/** Live example of one feature, with an event log and a theme switch. */
export function warPopoverExample(
  featureId: string,
  title: string,
  description: string,
  extras: PopoverExtras = {},
) {
  const attributes = extras.attributes ?? [];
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
          'display:flex;flex-wrap:wrap;gap:.75rem;align-items:center;justify-content:center;min-block-size:16rem;padding:1rem';
        const output = doc.createElement('output');
        output.setAttribute('data-log', '');
        output.style.cssText =
          'display:block;white-space:pre-wrap;min-block-size:5rem';
        const lines: string[] = [];
        const log = (text: string) => {
          lines.push(text);
          output.textContent = lines.slice(-5).join('\n');
        };
        const el: PopoverDemo['el'] = (tag, text = '', attrs = {}) => {
          const node = doc.createElement(tag);
          node.textContent = text;
          for (const [name, value] of Object.entries(attrs))
            node.setAttribute(name, value);
          return node;
        };
        const pop = create(doc, '', attributes) as WarPopover;
        const anchor = el('button', title, {
          type: 'button',
          slot: 'trigger',
        }) as HTMLButtonElement;
        pop.append(anchor);
        for (const type of EVENTS)
          pop.addEventListener(type, (event) => {
            const detail = (event as CustomEvent<unknown>).detail;
            log(
              `${type} ${detail === undefined ? '' : JSON.stringify(detail)}`,
            );
          });
        stage.append(pop);
        target.replaceChildren(stage, output);
        const button = (label: string, onClick: () => void) => {
          const node = el('button', label, {
            type: 'button',
          }) as HTMLButtonElement;
          node.addEventListener('click', onClick);
          stage.append(node);
          return node;
        };
        extras.setup?.({ pop, anchor, stage, doc, log, button, el });
        const own = [
          pop.content,
          pop.contentHtml,
          pop.steps,
          pop.items,
          pop.template,
          pop.loadContent,
          pop.validationMessages,
        ].some(Boolean);
        if (!own && pop.picker === 'none' && pop.childElementCount <= 1)
          pop.append(el('p', description, { style: 'margin:0' }));
      },
    },
    (frame) => {
      const markup = source(
        frame,
        '<button slot="trigger">Open</button>',
        attributes,
      );
      return extras.code
        ? `${markup}\n\n// popover is the war-popover element\n${extras.code}`
        : markup;
    },
  );
}
