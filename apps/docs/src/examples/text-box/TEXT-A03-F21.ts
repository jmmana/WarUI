import { check } from '../../lib/element-example.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A03-F21',
  'Cancelable action events and programmatic API',
  'Cancelling war-clear keeps the text.',
  {
    controls: [check('cancel', 'Cancel war-clear', true)],
    attributes: [
      ['clearable', true],
      ['default-value', 'Keep me'],
    ],
    setup(field, values) {
      if (values.cancel)
        field.addEventListener('war-clear', (event) => event.preventDefault());
    },
  },
);
