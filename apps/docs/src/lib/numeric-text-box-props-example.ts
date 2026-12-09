import {
  choice,
  defineElementExample,
  type Attribute,
} from './element-example.js';

const { source, example, create } = defineElementExample({
  tag: 'war-numeric-text-box',
  names: {
    html: 'war-numeric-text-box',
    react: 'WarNumericTextBox',
    angular: 'war-numeric-text-box-angular',
    vue: 'WarNumericTextBox',
    blazor: 'WarNumericTextBox',
  },
});

/**
 * Live example of one feature that also needs properties no attribute can carry
 * (functions, lists, messages). The setup note is shown below the source.
 */
export function warNumericTextBoxPropsExample(
  featureId: string,
  title: string,
  description: string,
  attributes: readonly Attribute[],
  setup?: (field: HTMLElement) => void,
) {
  return example(
    {
      featureId,
      title,
      description,
      expectedBehavior: description,
      controls: [choice('theme', 'Theme', 'auto', ['auto', 'light', 'dark'])],
      render(target, values) {
        if (values.theme === 'light' || values.theme === 'dark')
          target.setAttribute('data-war-theme', values.theme);
        else target.removeAttribute('data-war-theme');
        const field = create(target.ownerDocument, '', attributes);
        setup?.(field);
        target.replaceChildren(field);
      },
    },
    (frame) => source(frame, '', attributes),
  );
}
