import { warNumericTextBoxPropsExample } from '../../lib/numeric-text-box-props-example.js';

export default warNumericTextBoxPropsExample(
  'NUME-A08-F11',
  'Scoped theming and inheritance',
  'The nearest data-theme ancestor sets the theme.',
  [
    ['label', 'Scoped'],
    ['value', '4'],
  ],
  (field) => {
    const scope = field.ownerDocument.createElement('div');
    scope.setAttribute('data-theme', 'high-contrast');
    queueMicrotask(() => {
      field.before(scope);
      scope.append(field);
    });
  },
);
