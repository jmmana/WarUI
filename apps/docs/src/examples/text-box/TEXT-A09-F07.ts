import { addActions } from '../../lib/text-box-demo.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A09-F07',
  'Live-region error announcements',
  'The error container is an alert, so a new message is announced when it appears.',
  {
    attributes: [['required', true]],
    setup(field) {
      addActions(field, [
        [
          'Show error',
          (box) => {
            box.reportValidity();
          },
        ],
      ]);
    },
  },
);
