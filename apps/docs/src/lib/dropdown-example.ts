import type { WarDropdown, WarDropdownItem } from '@warlockcode/warui';
import {
  choice,
  defineElementExample,
  type Attribute,
} from './element-example.js';

const { source, example, create } = defineElementExample({
  tag: 'war-dropdown',
  names: {
    html: 'war-dropdown',
    react: 'WarDropdown',
    angular: 'war-dropdown-angular',
    vue: 'WarDropdown',
    blazor: 'WarDropdown',
  },
});

export const fileItems: readonly WarDropdownItem[] = [
  { id: 'new', label: 'New file', icon: '+', shortcut: 'mod+n' },
  { id: 'open', label: 'Open', icon: '↗', shortcut: 'mod+o' },
  { id: 'rename', label: 'Rename' },
  { id: 'delete', label: 'Delete', tone: 'danger' },
];

export interface DropdownDemo {
  drop: WarDropdown;
  stage: HTMLElement;
  doc: Document;
  log(text: string): void;
  button(label: string, onClick: () => void): HTMLButtonElement;
  el(
    tag: string,
    text?: string,
    attributes?: Record<string, string>,
  ): HTMLElement;
}

export interface DropdownExtras {
  attributes?: readonly Attribute[];
  setup?: (demo: DropdownDemo) => void;
  code?: string;
}

const EVENTS = [
  'war-open-change',
  'war-select',
  'war-change',
  'war-search',
  'war-create',
  'war-reorder',
  'war-navigate',
  'war-blocked',
  'war-error',
  'war-announce',
];

/** Live example of one feature, with an event log and a theme switch. */
export function warDropdownExample(
  featureId: string,
  title: string,
  description: string,
  extras: DropdownExtras = {},
) {
  const attributes: readonly Attribute[] = [
    ['placeholder', 'Actions'],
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
          'display:flex;flex-wrap:wrap;gap:.75rem;align-items:flex-start;justify-content:center;min-block-size:22rem;padding:1rem';
        const output = doc.createElement('output');
        output.setAttribute('data-log', '');
        output.style.cssText =
          'display:block;white-space:pre-wrap;min-block-size:5rem';
        const lines: string[] = [];
        const log = (text: string) => {
          lines.push(text);
          output.textContent = lines.slice(-5).join('\n');
        };
        const el: DropdownDemo['el'] = (tag, text = '', attrs = {}) => {
          const node = doc.createElement(tag);
          node.textContent = text;
          for (const [name, value] of Object.entries(attrs))
            node.setAttribute(name, value);
          return node;
        };
        const drop = create(doc, '', attributes) as WarDropdown;
        drop.items = fileItems.map((item) => ({ ...item }));
        for (const type of EVENTS)
          drop.addEventListener(type, (event) => {
            const { item, ...detail } =
              (event as CustomEvent<Record<string, unknown> | undefined>)
                .detail ?? {};
            void item;
            log(`${type} ${JSON.stringify(detail)}`);
          });
        stage.append(drop);
        target.replaceChildren(stage, output);
        const button = (label: string, onClick: () => void) => {
          const node = el('button', label, {
            type: 'button',
          }) as HTMLButtonElement;
          node.addEventListener('click', onClick);
          stage.append(node);
          return node;
        };
        extras.setup?.({ drop, stage, doc, log, button, el });
      },
    },
    (frame) => {
      const markup = source(frame, '', attributes);
      return extras.code
        ? `${markup}\n\n// drop is the war-dropdown element\n${extras.code}`
        : markup;
    },
  );
}
