import { warNumericTextBoxPropsExample } from '../../lib/numeric-text-box-props-example.js';

export default warNumericTextBoxPropsExample(
  'NUME-A08-F10',
  'Custom templates and slots',
  'Slots replace the tooltip and the empty state.',
  [
    ['label', 'Slots'],
    ['show-on-focus', true],
  ],
  (field) => {
    const tip = field.ownerDocument.createElement('span');
    tip.slot = 'tooltip';
    tip.textContent = 'Tooltip from a slot';
    const empty = field.ownerDocument.createElement('em');
    empty.slot = 'empty';
    empty.textContent = 'No value yet';
    field.append(tip, empty);
  },
);
