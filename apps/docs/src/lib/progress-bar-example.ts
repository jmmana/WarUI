import type { WarProgressBar } from '@warlockcode/warui';
import { defineElementExample, type Attribute } from './element-example.js';
import type { Example } from './examples.js';

const { example, source } = defineElementExample({
  tag: 'war-progress-bar',
  names: {
    html: 'war-progress-bar',
    react: 'WarProgressBar',
    angular: 'war-progress-bar-angular',
    vue: 'WarProgressBar',
    blazor: 'WarProgressBar',
  },
});

type ControlValues = Parameters<Example['render']>[1];
type ProgressDemo = Pick<
  Example,
  'featureId' | 'title' | 'expectedBehavior' | 'api' | 'controls'
> & {
  attributes?: readonly Attribute[];
  code?: string;
  setup?: (
    bar: WarProgressBar,
    target: HTMLElement,
    values: ControlValues,
  ) => void;
};

export function progressBarExample(demo: ProgressDemo): Example {
  const attributes = demo.attributes ?? [];
  return example(
    {
      featureId: demo.featureId,
      title: demo.title,
      expectedBehavior: demo.expectedBehavior,
      description: demo.expectedBehavior,
      api: demo.api,
      controls: demo.controls,
      render(target, values) {
        const element = target.ownerDocument.createElement('war-progress-bar');
        for (const [name, value] of attributes)
          element.setAttribute(name, value === true ? '' : value);
        target.append(element);
        demo.setup?.(element, target, values);
      },
    },
    (frame) =>
      [source(frame, '', attributes), demo.code].filter(Boolean).join('\n\n'),
  );
}

export function button(
  target: HTMLElement,
  label: string,
  action: () => void,
): void {
  const element = target.ownerDocument.createElement('button');
  element.type = 'button';
  element.textContent = label;
  element.addEventListener('click', action);
  target.append(element);
}

export function output(target: HTMLElement): HTMLOutputElement {
  const element = target.ownerDocument.createElement('output');
  element.style.display = 'block';
  target.append(element);
  return element;
}
