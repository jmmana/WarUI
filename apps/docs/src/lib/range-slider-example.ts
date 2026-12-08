import type { WarRangeSlider } from '@warlockcode/warui';
import {
  choice,
  defineElementExample,
  type Attribute,
} from './element-example.js';

const { source, example, create } = defineElementExample({
  tag: 'war-range-slider',
  names: {
    html: 'war-range-slider',
    react: 'WarRangeSlider',
    angular: 'war-range-slider-angular',
    vue: 'WarRangeSlider',
    blazor: 'WarRangeSlider',
  },
});

export interface RangeSliderDemo {
  s: WarRangeSlider;
  stage: HTMLElement;
  doc: Document;
  log(text: unknown): void;
  button(label: string, onClick: () => unknown): HTMLButtonElement;
  el(
    tag: string,
    text?: string,
    attributes?: Record<string, string>,
  ): HTMLElement;
  /** Another real range slider next to the first one. */
  make(attributes?: Record<string, string>): WarRangeSlider;
}

export interface RangeSliderExtras {
  attributes?: readonly Attribute[];
  setup?: (demo: RangeSliderDemo) => unknown;
  code?: string;
}

const EVENTS = [
  'war-change',
  'war-clamp',
  'war-invalid',
  'war-submit',
  'war-bounds',
  'war-zoom',
  'war-error',
  'war-locale-change',
];

/** Live example of one feature, with an event log and a theme switch. */
export function warRangeSliderExample(
  featureId: string,
  title: string,
  description: string,
  extras: RangeSliderExtras = {},
) {
  const attributes = extras.attributes ?? [
    ['label', 'Price'],
    ['value', '20,80'],
  ];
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
        const el: RangeSliderDemo['el'] = (tag, text = '', attrs = {}) => {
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
              log(`${type} ${JSON.stringify(detail?.['value'] ?? detail)}`);
            });
        };
        const make: RangeSliderDemo['make'] = (attrs = {}) => {
          const node = create(doc, '', Object.entries(attrs)) as WarRangeSlider;
          watch(node);
          stage.append(node);
          return node;
        };
        const s = create(doc, '', attributes) as WarRangeSlider;
        watch(s);
        stage.append(s);
        target.replaceChildren(stage, output);
        const button: RangeSliderDemo['button'] = (label, onClick) => {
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
        ? `${markup}\n\n// s is the war-range-slider element\n${extras.code}`
        : markup;
    },
  );
}
