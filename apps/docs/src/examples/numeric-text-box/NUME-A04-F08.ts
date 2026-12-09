import { warNumericTextBoxPropsExample } from '../../lib/numeric-text-box-props-example.js';

export default warNumericTextBoxPropsExample(
  'NUME-A04-F08',
  'Real-time checks against services',
  'A debounced async check marks taken values.',
  [
    ['label', 'Seat (7 is taken)'],
    ['debounce', '300'],
    ['value', '7'],
  ],
  (field) => {
    Object.assign(field, {
      asyncValidator: (value: number | null) =>
        new Promise<string | null>((resolve) =>
          setTimeout(() => resolve(value === 7 ? 'Already taken.' : null), 200),
        ),
    });
  },
);
