import type { WarDataView } from '@warlockcode/warui';
import type { Control, Example, OpenCriterion } from './examples.js';
import { defineElementExample, type Attribute } from './element-example.js';

const { source, example } = defineElementExample({
  tag: 'war-data-view',
  names: {
    html: 'war-data-view',
    react: 'WarDataView',
    angular: 'war-data-view-angular',
    vue: 'WarDataView',
    blazor: 'WarDataView',
  },
});

export type DataViewValues = Readonly<
  Record<string, string | number | boolean>
>;

export interface DataViewDemo {
  id: string;
  title: string;
  expected: string;
  openCriteria?: readonly OpenCriterion[];
  controls: readonly Control[];
  attributes?: (values: DataViewValues) => readonly Attribute[];
  markup?: (values: DataViewValues) => string;
  /** Script setup; `log` writes to the readout under the element. */
  setup?: (
    element: WarDataView,
    values: DataViewValues,
    log: (message: string) => void,
    button: (label: string, run: () => void) => void,
  ) => void;
}

export function dataviewExample(demo: DataViewDemo): Example {
  const defaults = Object.fromEntries(
    demo.controls.map((control) => [control.name, control.default]),
  );
  const attributes = (values: DataViewValues) =>
    demo.attributes?.(values) ?? [];
  const markup = (values: DataViewValues) => demo.markup?.(values) ?? '';
  const built = example(
    {
      featureId: demo.id,
      title: demo.title,
      description: demo.expected,
      expectedBehavior: demo.expected,
      controls: demo.controls,
      render(target, values) {
        const doc = target.ownerDocument;
        const element = doc.createElement(
          'war-data-view',
        ) as unknown as WarDataView;
        for (const [name, value] of attributes(values))
          element.setAttribute(name, value === true ? '' : value);
        const template = doc.createElement('template');
        template.innerHTML = markup(values);
        element.append(template.content);
        const bar = doc.createElement('div');
        const output = doc.createElement('output');
        target.append(bar, element, output);
        demo.setup?.(
          element,
          values,
          (message) => {
            output.textContent = message;
          },
          (label, run) => {
            const button = doc.createElement('button');
            button.type = 'button';
            button.textContent = label;
            button.addEventListener('click', run);
            bar.append(button);
          },
        );
      },
    },
    (frame) => source(frame, markup(defaults), attributes(defaults)),
    (frame, values) => source(frame, markup(values), attributes(values)),
  );
  return { ...built, openCriteria: demo.openCriteria };
}
