import type { WarMenuBar, WarMenuBarItem } from '@warlockcode/warui';
import {
  choice,
  defineElementExample,
  type Attribute,
} from './element-example.js';

const { source, example, create } = defineElementExample({
  tag: 'war-menu-bar',
  names: {
    html: 'war-menu-bar',
    react: 'WarMenuBar',
    angular: 'war-menu-bar-angular',
    vue: 'WarMenuBar',
    blazor: 'WarMenuBar',
  },
});

export const appMenu = (): WarMenuBarItem[] => [
  {
    id: 'file',
    label: 'File',
    accessKey: 'f',
    children: [
      { id: 'new', label: 'New', shortcut: 'alt+n' },
      { id: 'open', label: 'Open', shortcut: 'alt+o' },
      { id: 'close', label: 'Close' },
    ],
  },
  {
    id: 'edit',
    label: 'Edit',
    accessKey: 'e',
    children: [
      { id: 'undo', label: 'Undo' },
      { id: 'redo', label: 'Redo' },
    ],
  },
  {
    id: 'view',
    label: 'View',
    accessKey: 'v',
    children: [
      { id: 'zoom-in', label: 'Zoom in' },
      { id: 'zoom-out', label: 'Zoom out' },
    ],
  },
  { id: 'help', label: 'Help', accessKey: 'h' },
];

export interface MenuBarDemo {
  bar: WarMenuBar;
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

export interface MenuBarExtras {
  attributes?: readonly Attribute[];
  setup?: (demo: MenuBarDemo) => void | Promise<void>;
  code?: string;
}

const EVENTS = [
  'war-command',
  'war-menu-change',
  'war-navigate',
  'war-shortcut-change',
];

/** Live example of one feature, with an event log and a theme switch. */
export function warMenuBarExample(
  featureId: string,
  title: string,
  description: string,
  extras: MenuBarExtras = {},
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
        target.style.inlineSize = '100%';
        const doc = target.ownerDocument;
        const stage = doc.createElement('div');
        stage.style.cssText =
          'display:flex;inline-size:100%;box-sizing:border-box;flex-direction:column;gap:.75rem;align-items:stretch;min-block-size:20rem;padding:1rem';
        const output = doc.createElement('output');
        output.setAttribute('data-log', '');
        output.style.cssText =
          'display:block;white-space:pre-wrap;min-block-size:5rem';
        const lines: string[] = [];
        const log = (text: string) => {
          lines.push(text);
          output.textContent = lines.slice(-5).join('\n');
        };
        const el: MenuBarDemo['el'] = (tag, text = '', attrs = {}) => {
          const node = doc.createElement(tag);
          node.textContent = text;
          for (const [name, value] of Object.entries(attrs))
            node.setAttribute(name, value);
          return node;
        };
        const bar = create(doc, '', attributes) as WarMenuBar;
        bar.items = appMenu();
        for (const type of EVENTS)
          bar.addEventListener(type, (event) =>
            log(
              `${type} ${JSON.stringify((event as CustomEvent<unknown>).detail)}`,
            ),
          );
        const controls = el('div', '', {
          style: 'display:flex;flex-wrap:wrap;gap:.5rem',
        });
        stage.append(bar, controls);
        target.replaceChildren(stage, output);
        const button = (label: string, onClick: () => void) => {
          const node = el('button', label, {
            type: 'button',
          }) as HTMLButtonElement;
          node.addEventListener('click', onClick);
          controls.append(node);
          return node;
        };
        void extras.setup?.({ bar, stage, doc, log, button, el });
      },
    },
    (frame) => {
      const markup = source(frame, '', attributes);
      return extras.code
        ? `${markup}\n\n// bar is the war-menu-bar element\n${extras.code}`
        : markup;
    },
  );
}
