import type { WarDataList } from '@warlockcode/warui';
import type { Control, Example } from './examples.js';
import { defineElementExample, type Attribute } from './element-example.js';

const { source, example } = defineElementExample({
  tag: 'war-data-list',
  names: {
    html: 'war-data-list',
    react: 'WarDataList',
    angular: 'war-data-list-angular',
    vue: 'WarDataList',
    blazor: 'WarDataList',
  },
});

export type DataListValues = Readonly<
  Record<string, string | number | boolean>
>;

export interface DataListDemo {
  id: string;
  title: string;
  expected: string;
  controls: readonly Control[];
  attributes?: (values: DataListValues) => readonly Attribute[];
  markup?: (values: DataListValues) => string;
  /** Script setup; `log` writes to the readout under the element. */
  setup?: (
    element: WarDataList,
    values: DataListValues,
    log: (message: string) => void,
    button: (label: string, run: () => void) => void,
  ) => void;
}

export function datalistExample(demo: DataListDemo): Example {
  const defaults = Object.fromEntries(
    demo.controls.map((control) => [control.name, control.default]),
  );
  const attributes = (values: DataListValues) =>
    demo.attributes?.(values) ?? [];
  const markup = (values: DataListValues) => demo.markup?.(values) ?? '';
  return example(
    {
      featureId: demo.id,
      title: demo.title,
      description: demo.expected,
      expectedBehavior: demo.expected,
      controls: demo.controls,
      render(target, values) {
        const doc = target.ownerDocument;
        const element = doc.createElement(
          'war-data-list',
        ) as unknown as WarDataList;
        for (const [name, value] of attributes(values))
          element.setAttribute(name, value === true ? '' : value);
        const template = doc.createElement('template');
        template.innerHTML = markup(values);
        element.append(template.content);
        const bar = doc.createElement('div');
        const output = doc.createElement('output');
        output.style.display = 'block';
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
}
