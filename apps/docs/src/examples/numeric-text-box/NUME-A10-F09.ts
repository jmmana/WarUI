import { warNumericTextBoxPropsExample } from '../../lib/numeric-text-box-props-example.js';

export default warNumericTextBoxPropsExample(
  'NUME-A10-F09',
  'Data adapters',
  'An adapter maps the number to a model.',
  [
    ['label', 'Amount model'],
    ['value', '12.5'],
  ],
  (field) => {
    Object.assign(field, {
      adapter: {
        toModel: (value: number | null) =>
          value === null ? null : { amount: value },
        fromModel: (model: { amount: number } | null) => model?.amount ?? null,
      },
    });
  },
);
