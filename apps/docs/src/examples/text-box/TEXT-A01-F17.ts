import { addActions } from '../../lib/text-box-demo.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A01-F17',
  'Programmatic select and selection range',
  'The buttons select all the text or only characters 2 to 5.',
  {
    attributes: [['default-value', 'Hello programmatic world']],
    setup(field) {
      addActions(field, [
        ['Select all', (box) => box.select()],
        [
          'Select 2 to 5',
          (box) => {
            box.focus();
            box.setSelectionRange(2, 5);
          },
        ],
      ]);
    },
  },
);
