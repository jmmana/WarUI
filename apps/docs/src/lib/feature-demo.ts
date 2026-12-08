import {
  choice,
  defineElementExample,
  type Attribute,
} from './element-example.js';

export interface FeatureDemo<T extends HTMLElement> {
  /** The element under demonstration. */
  d: T;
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
}

export interface FeatureExtras<T extends HTMLElement> {
  /** Replaces the default attributes. */
  attributes?: readonly Attribute[];
  setup?: (demo: FeatureDemo<T>) => unknown;
  code?: string;
}

export interface FeatureDemoConfig<T extends HTMLElement> {
  tag: string;
  /** React and Vue component name. */
  name: string;
  attributes: readonly Attribute[];
  events: readonly string[];
  /** Gives every new element its data. */
  prepare?: (element: T, doc: Document) => void;
}

/** Live examples of one component, with an event log and a theme switch. */
export function defineFeatureDemo<T extends HTMLElement>(
  config: FeatureDemoConfig<T>,
) {
  const { source, example, create } = defineElementExample({
    tag: config.tag,
    names: {
      html: config.tag,
      react: config.name,
      angular: `${config.tag}-angular`,
      vue: config.name,
      blazor: config.name,
    },
  });
  return (
    featureId: string,
    title: string,
    description: string,
    extras: FeatureExtras<T> = {},
  ) => {
    const attributes = extras.attributes ?? config.attributes;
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
            'display:flex;flex-wrap:wrap;gap:.75rem;align-items:flex-start;align-content:flex-start;min-block-size:18rem;padding:1rem';
          const output = doc.createElement('output');
          output.setAttribute('data-log', '');
          output.style.cssText =
            'display:block;white-space:pre-wrap;min-block-size:5rem';
          const lines: string[] = [];
          const log = (text: unknown) => {
            lines.push(typeof text === 'string' ? text : JSON.stringify(text));
            output.textContent = lines.slice(-8).join('\n');
          };
          const el: FeatureDemo<T>['el'] = (tag, text = '', attrs = {}) => {
            const node = doc.createElement(tag);
            node.textContent = text;
            for (const [name, value] of Object.entries(attrs))
              node.setAttribute(name, value);
            return node;
          };
          const prepare = (list: readonly Attribute[]) => {
            const node = create(doc, '', list) as T;
            config.prepare?.(node, doc);
            for (const type of config.events)
              node.addEventListener(type, (event) => {
                const detail = (event as CustomEvent<Record<string, unknown>>)
                  .detail;
                log(
                  `${type} ${JSON.stringify(detail, (key, value: unknown) => (key === 'item' || key === 'element' ? undefined : value))}`,
                );
              });
            stage.append(node);
            return node;
          };
          const d = prepare(attributes);
          target.replaceChildren(stage, output);
          const button: FeatureDemo<T>['button'] = (label, onClick) => {
            const node = el('button', label, {
              type: 'button',
            }) as HTMLButtonElement;
            node.addEventListener('click', () => void onClick());
            stage.append(node);
            return node;
          };
          const make: FeatureDemo<T>['make'] = (attrs = {}) =>
            prepare(Object.entries(attrs));
          await extras.setup?.({ d, stage, doc, log, button, el, make });
        },
      },
      (frame) => {
        const markup = source(frame, '', attributes);
        return extras.code
          ? `${markup}\n\n// d is the ${config.tag} element\n${extras.code}`
          : markup;
      },
    );
  };
}
