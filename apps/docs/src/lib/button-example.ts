import { check, choice, defineElementExample } from './element-example.js';

const { source, example, create } = defineElementExample({
  tag: 'war-button',
  names: {
    html: 'war-button',
    react: 'WarButton',
    angular: 'war-button-angular',
    vue: 'WarButton',
    blazor: 'WarButton',
  },
});

export { check, choice };
export const buttonSource = source;
export const buttonExample = example;
export const button = create;

export interface ButtonFeatureDemo {
  featureId: string;
  title: string;
  description: string;
  expectedBehavior: string;
  label?: string;
  attributes: readonly (readonly [string, string | true])[];
  /** Wires properties and handlers that attributes cannot express. */
  setup?: (element: HTMLElement, log: (message: string) => void) => void;
}

/** One live button with an event log, plus the per-framework source. */
export function buttonFeature(demo: ButtonFeatureDemo) {
  const label = demo.label ?? 'Save';
  return buttonExample(
    {
      featureId: demo.featureId,
      title: demo.title,
      description: demo.description,
      expectedBehavior: demo.expectedBehavior,
      controls: [check('rtl', 'Right to left', false)],
      render(target, { rtl }) {
        const doc = target.ownerDocument;
        const stage = doc.createElement('div');
        stage.dir = rtl ? 'rtl' : 'ltr';
        stage.style.padding = 'var(--war-space-md)';
        const element = button(doc, label, demo.attributes);
        const output = doc.createElement('output');
        output.style.display = 'block';
        output.style.marginBlockStart = 'var(--war-space-sm)';
        demo.setup?.(element, (message) => {
          output.textContent = message;
        });
        stage.append(element, output);
        target.append(stage);
      },
    },
    (frame) => buttonSource(frame, label, demo.attributes),
  );
}
