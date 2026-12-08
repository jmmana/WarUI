import { warNumericTextBoxPropsExample } from '../../lib/numeric-text-box-props-example.js';

export default warNumericTextBoxPropsExample(
  'NUME-A05-F07',
  'Slider and stepper pairing',
  'The field and a slider move together.',
  [
    ['label', 'Level'],
    ['pair-with', 'level-slider'],
    ['value', '30'],
  ],
  (field) => {
    queueMicrotask(() => {
      const slider = field.ownerDocument.createElement('input');
      slider.type = 'range';
      slider.id = 'level-slider';
      field.after(slider);
    });
  },
);
