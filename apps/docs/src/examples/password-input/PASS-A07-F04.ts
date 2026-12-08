import { choice } from '../../lib/element-example.js';
import { passwordDemo } from '../../lib/password-input-demo.js';

export default passwordDemo(
  'PASS-A07-F04',
  'Dates, times and calendars',
  'Last used date and unlock time are formatted per locale.',
  {
    controls: [choice('lang', 'Locale', 'es', ['en', 'es', 'de', 'fr'])],
    attributes: [['last-used', '2026-03-04']],
    setup: ({ field, values }) => {
      field.lang = String(values.lang);
      field.lockedUntil = Date.now() + 3_600_000;
    },
  },
);
