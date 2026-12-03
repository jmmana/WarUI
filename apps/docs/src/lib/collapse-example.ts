import type { Control, Example } from './examples.js';
import { defineElementExample } from './element-example.js';
import type { WarCollapse } from '@warlockcode/warui';

const { source, example } = defineElementExample({
  tag: 'war-collapse',
  names: {
    html: 'war-collapse',
    react: 'WarCollapse',
    angular: 'war-collapse-angular',
    vue: 'WarCollapse',
    blazor: 'WarCollapse',
  },
});

export function collapseExample(
  featureId: string,
  title: string,
  expectedBehavior: string,
  control: Control,
  attributes: Readonly<Record<string, string>> = {},
  configure?: (
    panel: WarCollapse,
    value: string | boolean | number,
    target: HTMLElement,
  ) => void,
  markup = '<p>Additional information inside the panel.</p>',
): Example {
  const fallback = [
    ['label', 'Details'] as const,
    ...Object.entries(attributes),
  ];
  if (!configure) fallback.push([control.name, String(control.default)]);
  return example(
    {
      featureId,
      title,
      description: expectedBehavior,
      expectedBehavior,
      controls: [control],
      render(target, values) {
        const panel = target.ownerDocument.createElement('war-collapse');
        for (const [name, value] of fallback) panel.setAttribute(name, value);
        const template = target.ownerDocument.createElement('template');
        template.innerHTML = markup;
        panel.append(template.content);
        const value = values[control.name] ?? control.default;
        if (!configure) panel.setAttribute(control.name, String(value));
        target.append(panel);
        configure?.(panel, value, target);
      },
    },
    (frame) => source(frame, markup, fallback),
  );
}
