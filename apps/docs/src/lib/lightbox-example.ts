import type { WarLightbox, WarLightboxItem } from '@warlockcode/warui';
import {
  choice,
  defineElementExample,
  type Attribute,
} from './element-example.js';

const { source, example, create } = defineElementExample({
  tag: 'war-lightbox',
  names: {
    html: 'war-lightbox',
    react: 'WarLightbox',
    angular: 'war-lightbox-angular',
    vue: 'WarLightbox',
    blazor: 'WarLightbox',
  },
});

/** A self-contained sample picture, so examples need no network. */
export function picture(label: string, hue: number, width = 800): string {
  const height = Math.round(width * 0.625);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 800 500"><rect width="800" height="500" fill="hsl(${hue},55%,45%)"/><circle cx="560" cy="170" r="90" fill="hsl(${hue + 60},70%,70%)"/><path d="M0 500 260 220 430 400 540 300 800 500Z" fill="hsl(${hue},45%,25%)"/><text x="30" y="60" font-family="sans-serif" font-size="40" fill="hsl(0,0%,100%)">${label}</text></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

const photos = (): WarLightboxItem[] =>
  ['Dunes', 'Harbour', 'Forest', 'Glacier'].map((title, i) => ({
    id: title.toLowerCase(),
    src: picture(title, i * 80 + 20),
    title,
    alt: `${title} landscape`,
    caption: `${title}, sample picture ${i + 1}`,
  }));

export interface LightboxDemo {
  s: WarLightbox;
  stage: HTMLElement;
  doc: Document;
  log(text: unknown): void;
  button(label: string, onClick: () => unknown): HTMLButtonElement;
  el(
    tag: string,
    text?: string,
    attributes?: Record<string, string>,
  ): HTMLElement;
  /** Another real lightbox next to the first one. */
  make(attributes?: Record<string, string>): WarLightbox;
  picture: typeof picture;
}

export interface LightboxExtras {
  attributes?: readonly Attribute[];
  setup?: (demo: LightboxDemo) => unknown;
  code?: string;
}

const EVENTS = [
  'war-open',
  'war-close',
  'war-change',
  'war-action',
  'war-error',
];

/** Live example of one feature, with an event log and a theme switch. */
export function warLightboxExample(
  featureId: string,
  title: string,
  description: string,
  extras: LightboxExtras = {},
) {
  // Docked by default, so the page controls and the log stay usable.
  const attributes = extras.attributes ?? [['mode', 'dock']];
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
          'display:flex;flex-wrap:wrap;gap:.5rem;align-items:flex-start;min-block-size:12rem;padding:1rem;--war-lightbox-width:min(28rem,92vw);--war-lightbox-height:min(21rem,55vh)';
        const output = doc.createElement('output');
        output.setAttribute('data-log', '');
        output.style.cssText =
          'display:block;white-space:pre-wrap;min-block-size:5rem';
        const lines: string[] = [];
        const log = (text: unknown) => {
          lines.push(typeof text === 'string' ? text : JSON.stringify(text));
          output.textContent = lines.slice(-8).join('\n');
        };
        const el: LightboxDemo['el'] = (tag, text = '', attrs = {}) => {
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
                `${type} ${JSON.stringify([detail?.['index'] ?? detail?.['id'] ?? detail?.['message'], detail?.['cause']])}`,
              );
            });
        };
        const make: LightboxDemo['make'] = (attrs = {}) => {
          const node = create(doc, '', Object.entries(attrs)) as WarLightbox;
          node.items = photos();
          watch(node);
          stage.append(node);
          return node;
        };
        const button: LightboxDemo['button'] = (label, onClick) => {
          const node = el('button', label, {
            type: 'button',
          }) as HTMLButtonElement;
          node.addEventListener('click', () => void onClick());
          stage.append(node);
          return node;
        };
        const s = create(doc, '', attributes) as WarLightbox;
        s.items = photos();
        watch(s);
        stage.append(s);
        target.replaceChildren(stage, output);
        button('Open viewer', () => s.open(s.index));
        await extras.setup?.({
          s,
          stage,
          doc,
          log,
          button,
          el,
          make,
          picture,
        });
      },
    },
    (frame) => {
      const markup = source(frame, '', attributes);
      return extras.code
        ? `${markup}\n\n// s is the war-lightbox element\n${extras.code}`
        : markup;
    },
  );
}
