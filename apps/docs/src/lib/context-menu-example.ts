import type { WarContextMenu, WarContextMenuItem } from '@warlockcode/warui';
import {
  choice,
  defineElementExample,
  type Attribute,
} from './element-example.js';

const { source, example, create } = defineElementExample({
  tag: 'war-context-menu',
  names: {
    html: 'war-context-menu',
    react: 'WarContextMenu',
    angular: 'war-context-menu-angular',
    vue: 'WarContextMenu',
    blazor: 'WarContextMenu',
  },
});

export const editItems: readonly WarContextMenuItem[] = [
  { id: 'cut', label: 'Cut', icon: '✂', shortcut: 'mod+x' },
  { id: 'copy', label: 'Copy', icon: '⧉', shortcut: 'mod+c' },
  { id: 'paste', label: 'Paste', icon: '▣', shortcut: 'mod+v' },
  { id: 'delete', label: 'Delete', tone: 'danger' },
];

export interface ContextMenuDemo {
  menu: WarContextMenu;
  /** The right-clickable area in the trigger slot. */
  area: HTMLElement;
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

export interface ContextMenuExtras {
  attributes?: readonly Attribute[];
  setup?: (demo: ContextMenuDemo) => void;
  code?: string;
}

const EVENTS = [
  'war-open-change',
  'war-select',
  'war-change',
  'war-search',
  'war-blocked',
  'war-action-error',
  'war-announce',
];

/** Live example of one feature, with an event log and a theme switch. */
export function warContextMenuExample(
  featureId: string,
  title: string,
  description: string,
  extras: ContextMenuExtras = {},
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
        const el: ContextMenuDemo['el'] = (tag, text = '', attrs = {}) => {
          const node = doc.createElement(tag);
          node.textContent = text;
          for (const [name, value] of Object.entries(attrs))
            node.setAttribute(name, value);
          return node;
        };
        const menu = create(doc, '', attributes) as WarContextMenu;
        menu.items = editItems.map((item) => ({ ...item }));
        const area = el(
          'div',
          'Right click, press and hold, or focus and press Shift+F10',
          {
            slot: 'trigger',
            tabindex: '0',
            style:
              'padding:2.5rem 1rem;border:1px dashed;inline-size:22rem;text-align:center',
          },
        );
        menu.append(area);
        for (const type of EVENTS)
          menu.addEventListener(type, (event) => {
            const { item, ...detail } =
              (event as CustomEvent<Record<string, unknown> | undefined>)
                .detail ?? {};
            void item;
            log(`${type} ${JSON.stringify(detail)}`);
          });
        stage.append(menu);
        target.replaceChildren(stage, output);
        const button = (label: string, onClick: () => void) => {
          const node = el('button', label, {
            type: 'button',
          }) as HTMLButtonElement;
          node.addEventListener('click', (event) => {
            event.stopPropagation();
            onClick();
          });
          stage.append(node);
          return node;
        };
        extras.setup?.({ menu, area, stage, doc, log, button, el });
      },
    },
    (frame) => {
      const markup = source(
        frame,
        '<div slot="trigger" tabindex="0">Right click here</div>',
        attributes,
      );
      return extras.code
        ? `${markup}\n\n// menu is the war-context-menu element\n${extras.code}`
        : markup;
    },
  );
}
