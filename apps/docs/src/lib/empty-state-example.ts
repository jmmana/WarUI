import type { WarEmptyState } from '@warlockcode/warui';
import type { Control, Example } from './examples.js';
import { defineElementExample } from './element-example.js';

const { source, example } = defineElementExample({
  tag: 'war-empty-state',
  names: {
    html: 'war-empty-state',
    react: 'WarEmptyState',
    angular: 'war-empty-state-angular',
    vue: 'WarEmptyState',
    blazor: 'WarEmptyState',
  },
});

export function emptyStateExample(
  featureId: string,
  title: string,
  expectedBehavior: string,
  control: Control,
  attributes: Readonly<Record<string, string>> = {},
  markup = '',
  configure?: (
    element: WarEmptyState,
    value: string | boolean | number | undefined,
    result: HTMLElement,
  ) => void,
): Example {
  const defaults = Object.entries({
    ...attributes,
    ...(configure ? {} : { [control.name]: String(control.default) }),
  });
  return example(
    {
      featureId,
      title,
      description: expectedBehavior,
      expectedBehavior,
      controls: [control],
      render(target, values) {
        const element = target.ownerDocument.createElement('war-empty-state');
        for (const [key, value] of Object.entries(attributes))
          element.setAttribute(key, value);
        if (markup) {
          const template = target.ownerDocument.createElement('template');
          template.innerHTML = markup;
          element.append(template.content);
        }
        const value = values[control.name] ?? control.default;
        const result = target.ownerDocument.createElement('p');
        element.addEventListener('war-action', (event) => {
          result.textContent = event.detail.action;
        });
        if (configure) configure(element, value, result);
        else element.setAttribute(control.name, String(value));
        target.append(element, result);
      },
    },
    (frame) => source(frame, markup, defaults),
  );
}
