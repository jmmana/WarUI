import { choice } from '../../lib/element-example.js';
import { passwordDemo } from '../../lib/password-input-demo.js';

export default passwordDemo(
  'PASS-A07-F03',
  'Locale number formatting',
  'Counts and estimates follow the field language.',
  {
    controls: [choice('lang', 'Locale', 'es', ['en', 'es', 'de', 'fr'])],
    attributes: [['show-estimate', true]],
    sample: 'T7#kq!Vz9m@Lp2xR',
    setup: ({ field, values }) => {
      field.lang = String(values.lang);
    },
  },
);
