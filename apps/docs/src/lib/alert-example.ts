import type { WarAlert } from '@warlockcode/warui';
import { defineElementExample, type Attribute } from './element-example.js';
import type { Example, Framework } from './examples.js';

const { source, example } = defineElementExample({
  tag: 'war-alert',
  names: {
    html: 'war-alert',
    react: 'WarAlert',
    angular: 'war-alert-angular',
    vue: 'WarAlert',
    blazor: 'WarAlert',
  },
});

type Values = Parameters<Example['render']>[1];

interface AlertDemo extends Omit<
  Example,
  'element' | 'status' | 'sources' | 'render'
> {
  message: string;
  attributes?: readonly Attribute[];
  markup?: string;
  configure?: (
    alert: WarAlert,
    target: HTMLElement,
    values: Values,
  ) => void | Promise<void>;
  sample?: (componentSource: string, frame: Framework) => string;
}

export { check, choice } from './element-example.js';
export const severities = ['info', 'success', 'warning', 'error', 'neutral'];
export const appearances = ['soft', 'outlined', 'filled'];

export function alertExample({
  message,
  attributes = [],
  markup,
  configure,
  sample,
  ...demo
}: AlertDemo): Example {
  return example(
    {
      ...demo,
      render(target, values) {
        const alert = target.ownerDocument.createElement(
          'war-alert',
        ) as WarAlert;
        alert.textContent = message;
        for (const [attribute, value] of attributes)
          alert.setAttribute(attribute, value === true ? '' : value);
        if (markup) {
          const template = target.ownerDocument.createElement('template');
          template.innerHTML = markup;
          alert.append(template.content);
        }
        target.append(alert);
        return configure?.(alert, target, values);
      },
    },
    (frame) => {
      const snippet = source(frame, message + (markup ?? ''), attributes);
      return sample ? sample(snippet, frame) : snippet;
    },
  );
}
