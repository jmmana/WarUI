import { warNumericTextBoxPropsExample } from '../../lib/numeric-text-box-props-example.js';

export default warNumericTextBoxPropsExample(
  'NUME-A08-F01',
  'Design tokens',
  'Tokens set radius, padding and colours.',
  [
    ['label', 'Tokens'],
    ['value', '4'],
  ],
  (field) => {
    Object.assign(field, {
      tokens: {
        radius: '1em',
        padding: '0.6em 1em',
        'hover-border': 'var(--war-color-primary)',
      },
    });
  },
);
