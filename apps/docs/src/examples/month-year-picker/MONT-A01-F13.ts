import { parseValue, serializeValue } from '@warlockcode/warui';
import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A01-F13',
  'Canonical period value model',
  'Produces canonical value objects with mode, ISO start/end dates, and round-trippable period keys via parseValue/serializeValue.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.defaultValue = '2025-03';
      await s.updateComplete;
      demo.button('Round-trip key', () => {
        const key = serializeValue(s.getValue());
        const parsed = parseValue(key);
        log(`key=${key}, parsed=${JSON.stringify(parsed)}`);
      });
    },
    code: `const parsed = parseValue('2025-Q2');
const key = serializeValue(parsed); // '2025-Q2'`,
  },
);
