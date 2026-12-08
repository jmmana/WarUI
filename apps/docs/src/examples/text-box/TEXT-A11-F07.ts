import { choice } from '../../lib/element-example.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A11-F07',
  'Light and dark themes',
  'The component theme wins over the surrounding page.',
  {
    controls: [choice('theme', 'Theme', 'dark', ['auto', 'light', 'dark'])],
    attributes: [['helper-text', 'Follows the chosen theme.']],
    properties: (values) => ({ theme: values.theme }),
  },
);
