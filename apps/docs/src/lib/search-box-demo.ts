import type { WarSearchBox } from '@warlockcode/warui';
import {
  choice,
  defineElementExample,
  type Attribute,
} from './element-example.js';

const { source, example, create } = defineElementExample({
  tag: 'war-search-box',
  names: {
    html: 'war-search-box',
    react: 'WarSearchBox',
    angular: 'war-search-box-angular',
    vue: 'WarSearchBox',
    blazor: 'WarSearchBox',
  },
});

export interface SearchBoxDemo {
  attributes: readonly Attribute[];
  /** Properties that have no attribute form. */
  setup?: (box: WarSearchBox) => void;
  /** Buttons that call the feature. */
  actions?: readonly (readonly [string, (box: WarSearchBox) => unknown])[];
  /** Live text that proves what the feature did. */
  readout?: (box: WarSearchBox) => unknown;
  /** CSS for styling hooks, applied while the demo is shown. */
  css?: string;
  /** Script shown after the markup. */
  script?: string;
}

const events = [
  'war-input',
  'war-search',
  'war-select',
  'war-open',
  'war-page',
  'war-refine',
  'war-follow',
  'war-manual',
  'war-date-range',
  'war-voice',
  'war-image',
  'war-composition',
  'war-keydown',
  'war-localechange',
  'click',
  'change',
  'keyup',
];

/** Live example with action buttons and a readout of what happened. */
export function warSearchBoxDemo(
  featureId: string,
  title: string,
  description: string,
  demo: SearchBoxDemo,
) {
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
        const root = doc.createElement('div');
        root.style.cssText =
          'display:grid;gap:0.75rem;justify-items:start;max-width:100%';
        if (demo.css) {
          const style = doc.createElement('style');
          style.textContent = demo.css;
          root.append(style);
        }
        const box = create(doc, '', demo.attributes) as WarSearchBox;
        demo.setup?.(box);
        root.append(box);
        const bar = doc.createElement('div');
        bar.style.cssText = 'display:flex;flex-wrap:wrap;gap:0.5rem';
        const out = doc.createElement('output');
        out.style.cssText = 'white-space:pre-wrap;overflow-wrap:anywhere';
        const refresh = () => {
          if (demo.readout) out.textContent = String(demo.readout(box));
        };
        const later = () => setTimeout(refresh, 50);
        for (const [label, run] of demo.actions ?? []) {
          const button = doc.createElement('button');
          button.type = 'button';
          button.textContent = label;
          button.addEventListener('click', () => {
            void Promise.resolve(run(box)).then(later);
          });
          bar.append(button);
        }
        if (demo.actions) root.append(bar);
        if (demo.readout) {
          root.append(out);
          for (const name of events) root.addEventListener(name, later);
          later();
        }
        target.replaceChildren(root);
      },
    },
    (frame) =>
      [
        source(frame, '', demo.attributes),
        ...(demo.script ? [demo.script] : []),
      ].join('\n'),
  );
}
