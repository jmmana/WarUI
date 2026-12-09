import { warNumericTextBoxPropsExample } from '../../lib/numeric-text-box-props-example.js';

export default warNumericTextBoxPropsExample(
  'NUME-A01-F09',
  'Value snapping and allowed values',
  'Values snap to the nearest allowed value.',
  [['label', 'Opacity']],
  (field) => {
    (field as unknown as { allowedValues: number[] }).allowedValues = [
      0, 25, 50, 100,
    ];
  },
);
