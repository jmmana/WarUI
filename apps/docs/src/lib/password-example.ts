import { defineElementExample, type Attribute } from './element-example.js';
import type { Control } from './examples.js';

const { source, example, create } = defineElementExample({
  tag: 'war-password-input',
  names: {
    html: 'war-password-input',
    react: 'WarPasswordInput',
    angular: 'war-password-input-angular',
    vue: 'WarPasswordInput',
    blazor: 'WarPasswordInput',
  },
});

export function passwordExample(
  featureId: string,
  title: string,
  expectedBehavior: string,
  controls: readonly Control[],
  defaults: readonly Attribute[],
  configure: (
    values: Readonly<Record<string, string | boolean | number>>,
  ) => readonly Attribute[],
  icon = '',
  sampleValue = '',
) {
  return example(
    {
      featureId,
      title,
      description: expectedBehavior,
      expectedBehavior,
      controls,
      render(target, values) {
        const field = create(target.ownerDocument, '', configure(values));
        if (sampleValue) Object.assign(field, { value: sampleValue });
        if (icon) {
          const decoration = target.ownerDocument.createElement('span');
          decoration.slot = 'toggle';
          decoration.textContent = icon;
          field.append(decoration);
        }
        target.append(field);
      },
    },
    (frame) =>
      source(frame, icon ? `<span slot="toggle">${icon}</span>` : '', defaults),
  );
}
