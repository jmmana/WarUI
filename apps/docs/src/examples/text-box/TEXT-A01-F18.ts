import { addActions } from '../../lib/text-box-demo.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A01-F18',
  'setRangeText for inserting and replacing text',
  'Insert a token at the caret or replace the selected range, with the readout showing the new value.',
  {
    attributes: [['default-value', 'Dear ,']],
    setup(field) {
      addActions(field, [
        ['Insert Ada at 5', (box) => box.setRangeText('Ada', 5, 5, 'end')],
        ['Replace selection', (box) => box.setRangeText('[x]')],
      ]);
    },
  },
);
