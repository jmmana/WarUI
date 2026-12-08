import {
  choice,
  defineElementExample,
  type Attribute,
} from './element-example.js';
import type { Framework } from './examples.js';

const { source, example, create } = defineElementExample({
  tag: 'war-numeric-text-box',
  names: {
    html: 'war-numeric-text-box',
    react: 'WarNumericTextBox',
    angular: 'war-numeric-text-box-angular',
    vue: 'WarNumericTextBox',
    blazor: 'WarNumericTextBox',
  },
});

/** The element as a demo drives it. */
export type DemoField = HTMLElement & Record<string, any>;

export interface NumericDemo {
  /** One field per attribute list. */
  fields: readonly (readonly Attribute[])[];
  /** Buttons that call the feature on the fields. */
  actions?: readonly (readonly [string, (fields: DemoField[]) => unknown])[];
  /** Live text that proves what the feature did. */
  readout?: (fields: DemoField[]) => unknown;
  /** CSS scoped to the demo, for styling hooks. */
  css?: string;
  /** Source that replaces the generated markup of a framework. */
  sources?: Partial<Record<Framework, string>>;
}

/** Live example that shows a feature working: variants, actions and a readout. */
export function warNumericTextBoxDemo(
  featureId: string,
  title: string,
  description: string,
  demo: NumericDemo,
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
        root.dataset.numericDemo = featureId;
        root.style.cssText =
          'display:grid;gap:0.75rem;justify-items:start;max-width:100%';
        const fields = demo.fields.map(
          (attributes) => create(doc, '', attributes) as DemoField,
        );
        if (demo.css) {
          const style = doc.createElement('style');
          style.textContent = demo.css;
          root.append(style);
        }
        root.append(...fields);
        const out = doc.createElement('output');
        out.style.cssText = 'white-space:pre-wrap;overflow-wrap:anywhere';
        const refresh = () => {
          if (demo.readout) out.textContent = String(demo.readout(fields));
        };
        const later = () => setTimeout(refresh, 50);
        const bar = doc.createElement('div');
        bar.style.cssText = 'display:flex;flex-wrap:wrap;gap:0.5rem';
        for (const [label, run] of demo.actions ?? []) {
          const button = doc.createElement('button');
          button.type = 'button';
          button.textContent = label;
          button.addEventListener('click', () => {
            void run(fields);
            later();
          });
          bar.append(button);
        }
        if (demo.actions) root.append(bar);
        if (demo.readout) {
          root.append(out);
          for (const name of [
            'war-input',
            'war-change',
            'war-commit',
            'war-update',
            'war-cell-move',
            'focusin',
            'focusout',
            'keyup',
            'pointerup',
          ])
            root.addEventListener(name, later);
          later();
        }
        target.replaceChildren(root);
      },
    },
    (frame) =>
      demo.sources?.[frame] ??
      demo.fields.map((attributes) => source(frame, '', attributes)).join('\n'),
  );
}
