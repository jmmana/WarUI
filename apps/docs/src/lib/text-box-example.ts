import { defineElementExample, type Attribute } from './element-example.js';
import type { Control } from './examples.js';

const { source, example, create } = defineElementExample({
  tag: 'war-text-box',
  names: {
    html: 'war-text-box',
    react: 'WarTextBox',
    angular: 'war-text-box-angular',
    vue: 'WarTextBox',
    blazor: 'WarTextBox',
  },
});

type Values = Readonly<Record<string, string | boolean | number>>;

export interface TextBoxDemo {
  controls?: readonly Control[];
  attributes?: readonly Attribute[];
  properties?: (values: Values) => Readonly<Record<string, unknown>>;
  /** Extra behavior, run once the field is in the page. */
  setup?: (field: HTMLElement, values: Values) => void;
  /** Wraps the field in a form with submit and reset buttons. */
  form?: boolean;
  /** Replaces the framework snippet for React specific features. */
  react?: string;
}

/** Live field with a readout of its events and value. */
export function textBoxExample(
  featureId: string,
  title: string,
  expectedBehavior: string,
  demo: TextBoxDemo = {},
) {
  const attributes: readonly Attribute[] = [
    ['label', 'Name'],
    ...(demo.attributes ?? []),
  ];
  const built = example(
    {
      featureId,
      title,
      description: expectedBehavior,
      expectedBehavior,
      controls: demo.controls ?? [],
      render(target, values) {
        const doc = target.ownerDocument;
        const field = create(doc, '', attributes);
        Object.assign(field, demo.properties?.(values));
        const output = doc.createElement('output');
        output.style.display = 'block';
        const report = (event: Event) => {
          const detail = (event as CustomEvent<object>).detail;
          output.textContent = `${event.type} ${JSON.stringify(detail)}`;
        };
        for (const name of [
          'value-change',
          'change',
          'validation-change',
          'search',
          'clear',
          'copy',
        ])
          field.addEventListener(`war-${name}`, report);
        if (!demo.form) {
          target.append(field, output);
          demo.setup?.(field, values);
          return;
        }
        const form = doc.createElement('form');
        form.append(field);
        for (const kind of ['submit', 'reset'] as const) {
          const button = doc.createElement('war-button');
          button.type = kind;
          button.textContent = kind;
          form.append(button);
        }
        form.addEventListener('submit', (event) => {
          event.preventDefault();
          output.textContent = JSON.stringify([...new FormData(form)]);
        });
        target.append(form, output);
      },
    },
    (frame) => source(frame, '', attributes),
  );
  return demo.react
    ? { ...built, sources: { ...built.sources, react: demo.react } }
    : built;
}
