import type { WarColorPicker } from '@warlockcode/warui';
import type { Control, Example } from './examples.js';
import { defineElementExample, type Attribute } from './element-example.js';

const { source, example } = defineElementExample({
  tag: 'war-color-picker',
  names: {
    html: 'war-color-picker',
    react: 'WarColorPicker',
    angular: 'war-color-picker-angular',
    vue: 'WarColorPicker',
    blazor: 'WarColorPicker',
  },
});

export type ColorPickerValues = Readonly<
  Record<string, string | number | boolean>
>;

export interface ColorPickerDemo {
  id: string;
  title: string;
  expected: string;
  controls: readonly Control[];
  attributes?: (values: ColorPickerValues) => readonly Attribute[];
  markup?: (values: ColorPickerValues) => string;
  /** Script setup; `log` writes to the readout under the element. */
  setup?: (
    element: WarColorPicker,
    values: ColorPickerValues,
    log: (message: string) => void,
    button: (label: string, run: () => void) => void,
  ) => void;
}

export function colorpickerExample(demo: ColorPickerDemo): Example {
  const defaults = Object.fromEntries(
    demo.controls.map((control) => [control.name, control.default]),
  );
  const attributes = (values: ColorPickerValues) =>
    demo.attributes?.(values) ?? [];
  const markup = (values: ColorPickerValues) => demo.markup?.(values) ?? '';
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
          'war-color-picker',
        ) as unknown as WarColorPicker;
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
}

/** Writes the current value (plus optional extra text) to the readout after every change. */
export function bindReadout(
  element: WarColorPicker,
  log: (message: string) => void,
  extra?: (element: WarColorPicker) => string,
): void {
  const show = () =>
    log(
      extra
        ? `${element.currentValue} | ${extra(element)}`
        : element.currentValue,
    );
  element.addEventListener('valueInput', show);
  element.addEventListener('valueChange', show);
  show();
}

/** Text control. */
export function textControl(
  name: string,
  label: string,
  defaultValue: string,
): Control {
  return { name, label, type: 'text', default: defaultValue };
}
/** Number control. */
export function numberControl(
  name: string,
  label: string,
  defaultValue: number,
  min?: number,
  max?: number,
): Control {
  return { name, label, type: 'number', default: defaultValue, min, max };
}

/** Shows the ARIA attributes of one slider (and any extra text) after every change. */
export function bindAria(
  element: WarColorPicker,
  log: (message: string) => void,
  panel: string,
  extra?: (element: WarColorPicker) => string,
): void {
  const show = () => {
    const node = element.getAxisElement(panel);
    const attrs = ['role', 'aria-label', 'aria-labelledby', 'aria-valuemin']
      .concat(['aria-valuemax', 'aria-valuenow', 'aria-valuetext'])
      .concat(['aria-orientation'])
      .map((name) => `${name}=${node?.getAttribute(name) ?? '-'}`)
      .join(' ');
    log(extra ? `${attrs} | ${extra(element)}` : attrs);
  };
  element.addEventListener('valueInput', show);
  element.addEventListener('valueChange', show);
  void element.updateComplete.then(show);
}
