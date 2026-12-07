import {
  choice,
  defineElementExample,
  type Attribute,
} from './element-example.js';

const { source, example, create } = defineElementExample({
  tag: 'war-search-box',
  names: {
    html: 'war-search-box',
    react: 'WarSearchBox',
    angular: 'war-search-box-angular',
    vue: 'WarSearchBox',
    blazor: 'WarSearchBox',
  },
});

/** Live example of one feature, with a light, dark and auto theme switch. */
export function warSearchBoxExample(
  featureId: string,
  title: string,
  description: string,
  attributes: readonly Attribute[],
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
        target.replaceChildren(create(target.ownerDocument, '', attributes));
      },
    },
    (frame) => source(frame, '', attributes),
  );
}
