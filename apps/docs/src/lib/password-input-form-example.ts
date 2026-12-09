import { choice } from './element-example.js';
import { passwordExample } from './password-example.js';

/** Live example with a light, dark and auto theme switch. */
export function passwordFieldExample(
  featureId: string,
  title: string,
  description: string,
  attributes: readonly (readonly [string, string | true])[],
) {
  const base = passwordExample(
    featureId,
    title,
    description,
    [choice('theme', 'Theme', 'auto', ['auto', 'light', 'dark'])],
    attributes,
    () => attributes,
  );
  return {
    ...base,
    async render(
      target: HTMLElement,
      values: Readonly<Record<string, string | boolean | number>>,
    ) {
      if (values.theme === 'light' || values.theme === 'dark')
        target.setAttribute('data-war-theme', values.theme);
      else target.removeAttribute('data-war-theme');
      await base.render(target, values);
    },
  };
}
