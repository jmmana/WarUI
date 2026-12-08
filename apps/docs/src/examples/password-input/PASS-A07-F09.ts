import { choice } from '../../lib/element-example.js';
import { passwordDemo } from '../../lib/password-input-demo.js';

export default passwordDemo(
  'PASS-A07-F09',
  'Currency and unit localisation',
  'Crack time units are localised (the field shows no money).',
  {
    controls: [choice('lang', 'Locale', 'es', ['en', 'es', 'de', 'fr'])],
    attributes: [['show-estimate', true]],
    sample: 'blue-kettle',
    setup: ({ field, values }) => {
      field.lang = String(values.lang);
    },
  },
);
