import type { WarAppBar } from '@warlockcode/warui';
import {
  choice,
  defineElementExample,
  type Attribute,
} from './element-example.js';

const { source, example, create } = defineElementExample({
  tag: 'war-app-bar',
  names: {
    html: 'war-app-bar',
    react: 'WarAppBar',
    angular: 'war-app-bar-angular',
    vue: 'WarAppBar',
    blazor: 'WarAppBar',
  },
});

export interface AppBarDemo {
  bar: WarAppBar;
  stage: HTMLElement;
  doc: Document;
  log(text: string): void;
  button(label: string, onClick: () => void): HTMLButtonElement;
  el(
    tag: string,
    text?: string,
    attributes?: Record<string, string>,
  ): HTMLElement;
  /** Puts the bar inside its own scrolling frame with sections. */
  frame(): HTMLElement;
}

export interface AppBarExtras {
  attributes?: readonly Attribute[];
  setup?: (demo: AppBarDemo) => void;
  code?: string;
}

const EVENTS = [
  'war-nav-select',
  'war-action-click',
  'war-primary-action',
  'war-back',
  'war-search-input',
  'war-search-submit',
  'war-command-open',
  'war-user-menu-select',
  'war-workspace-change',
  'war-app-select',
  'war-theme-change',
  'war-locale-select',
  'war-spy-change',
  'war-selection-clear',
  'war-announcement-dismiss',
];

/** Live example of one feature, with an event log and a theme switch. */
export function warAppBarExample(
  featureId: string,
  title: string,
  description: string,
  extras: AppBarExtras = {},
) {
  const attributes: readonly Attribute[] = [
    ['brand-title', 'Acme'],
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
        target.style.inlineSize = '100%';
        const doc = target.ownerDocument;
        const stage = doc.createElement('div');
        stage.style.cssText =
          'display:flex;inline-size:100%;box-sizing:border-box;flex-direction:column;gap:.75rem;min-block-size:20rem;padding:.5rem';
        const output = doc.createElement('output');
        output.setAttribute('data-log', '');
        output.style.cssText =
          'display:block;white-space:pre-wrap;min-block-size:5rem';
        const lines: string[] = [];
        const log = (text: string) => {
          lines.push(text);
          output.textContent = lines.slice(-5).join('\n');
        };
        const el: AppBarDemo['el'] = (tag, text = '', attrs = {}) => {
          const node = doc.createElement(tag);
          node.textContent = text;
          for (const [name, value] of Object.entries(attrs))
            node.setAttribute(name, value);
          return node;
        };
        const bar = create(doc, '', attributes) as WarAppBar;
        bar.items = [
          { id: 'home', label: 'Home', href: '#home' },
          { id: 'projects', label: 'Projects', href: '#projects' },
          { id: 'reports', label: 'Reports', href: '#reports' },
        ];
        bar.collapseBelow = 520;
        for (const type of EVENTS)
          bar.addEventListener(type, (event) => {
            const detail = (event as CustomEvent<unknown>).detail;
            log(
              `${type} ${detail === undefined ? '' : JSON.stringify(detail)}`,
            );
          });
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
        const frame = () => {
          const box = el('div', '', {
            id: `frame-${featureId}`,
            style:
              'block-size:16rem;overflow:auto;border:1px solid;inline-size:100%',
          });
          box.append(bar);
          for (const name of ['home', 'projects', 'reports']) {
            const section = el('section', `Section ${name}`, {
              id: name,
              style: 'block-size:14rem;padding:1rem',
            });
            box.append(section);
          }
          stage.prepend(box);
          bar.scrollTarget = `#frame-${featureId}`;
          return box;
        };
        extras.setup?.({ bar, stage, doc, log, button, el, frame });
      },
    },
    (framework) => {
      const markup = source(framework, '', attributes);
      return extras.code
        ? `${markup}\n\n// bar is the war-app-bar element\n${extras.code}`
        : markup;
    },
  );
}
