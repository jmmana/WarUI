import {
  choice,
  defineElementExample,
  type Attribute,
} from './element-example.js';

export interface KitDemo<T> {
  s: T;
  stage: HTMLElement;
  doc: Document;
  log(text: unknown): void;
  button(label: string, onClick: () => unknown): HTMLButtonElement;
  el(
    tag: string,
    text?: string,
    attributes?: Record<string, string>,
  ): HTMLElement;
  /** Another real element next to the first one. */
  make(attributes?: Record<string, string>): T;
  /** Brings the element into view, for example by starting it. */
  show(): void;
}

export interface KitExtras<T> {
  attributes?: readonly Attribute[];
  setup?: (demo: KitDemo<T>) => unknown;
  code?: string;
}

export interface KitConfig<T> {
  tag: string;
  react: string;
  events: readonly string[];
  /** Fills a new element with sample content inside the stage. */
  prepare(element: T, demo: Pick<KitDemo<T>, 'stage' | 'doc' | 'el'>): void;
  show(element: T): void;
  showLabel?: string;
}

let stages = 0;

/** Live examples of one element, with an event log and a theme switch. */
/** What the last click of each demo button started, so tests can wait for it. */
export const demoActions = new WeakMap<Element, unknown>();

export function defineKitExample<T extends HTMLElement>(config: KitConfig<T>) {
  const { source, example, create } = defineElementExample({
    tag: config.tag,
    names: {
      html: config.tag,
      react: config.react,
      angular: `${config.tag}-angular`,
      vue: config.react,
      blazor: config.react,
    },
  });
  return (
    featureId: string,
    title: string,
    description: string,
    extras: KitExtras<T> = {},
  ) =>
    example(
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
          stage.className = `kit-stage-${++stages}`;
          stage.style.cssText =
            'display:flex;flex-direction:column;gap:.75rem;padding:1rem;min-block-size:22rem';
          const bar = doc.createElement('div');
          bar.style.cssText = 'display:flex;flex-wrap:wrap;gap:.5rem';
          const output = doc.createElement('output');
          output.setAttribute('data-log', '');
          output.style.cssText =
            'display:block;white-space:pre-wrap;min-block-size:5rem;overflow-wrap:anywhere';
          const lines: string[] = [];
          const log = (text: unknown) => {
            lines.push(typeof text === 'string' ? text : JSON.stringify(text));
            output.textContent = lines.slice(-8).join('\n');
          };
          const el: KitDemo<T>['el'] = (tag, text = '', attrs = {}) => {
            const node = doc.createElement(tag);
            node.textContent = text;
            for (const [name, value] of Object.entries(attrs))
              node.setAttribute(name, value);
            return node;
          };
          const make = (attrs: Record<string, string> = {}, parent = stage) => {
            const node = create(doc, '', Object.entries(attrs)) as T;
            config.prepare(node, { stage, doc, el });
            for (const type of config.events)
              node.addEventListener(type, (event) => {
                const detail = (event as CustomEvent<Record<string, unknown>>)
                  .detail;
                log(
                  `${type} ${JSON.stringify(detail, (key, value: unknown) => (key === 'data' || typeof value === 'function' ? undefined : value))}`.slice(
                    0,
                    110,
                  ),
                );
              });
            parent.append(node);
            return node;
          };
          const button: KitDemo<T>['button'] = (label, onClick) => {
            const node = el('button', label, {
              type: 'button',
            }) as HTMLButtonElement;
            node.addEventListener('click', () => {
              demoActions.set(node, onClick());
            });
            bar.append(node);
            return node;
          };
          target.replaceChildren(stage, output);
          stage.append(bar);
          const s = make(
            Object.fromEntries(
              (extras.attributes ?? []).map(([name, value]) => [
                name,
                value === true ? '' : value,
              ]),
            ),
          );
          const show = () => config.show(s);
          if (config.showLabel) button(config.showLabel, show);
          await extras.setup?.({
            s,
            stage,
            doc,
            log,
            button,
            el,
            make,
            show,
          });
        },
      },
      (frame) => {
        const markup = source(frame, '', extras.attributes ?? []);
        return extras.code
          ? `${markup}\n\n// s is the ${config.tag} element\n${extras.code}`
          : markup;
      },
    );
}
