import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A01-F14',
  'Autofocus on mount',
  'The field takes focus as soon as it is rendered.',
  {
    attributes: [['autofocus', true]],
  },
);
