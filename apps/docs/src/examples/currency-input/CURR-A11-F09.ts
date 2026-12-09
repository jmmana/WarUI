import { currencyDemo } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A11-F09',
  'Deterministic formatting and fake time',
  'A fixed locale and an injected clock make output and change times repeatable.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['value', '1234.5'],
      ],
    ],
    props: () => ({ clock: () => 1000 }),
    buttons: [
      [
        'Change',
        ([f]) => {
          f!.setValue(2);
          return JSON.stringify(f!.changes);
        },
      ],
    ],
    check: {
      run: ([f]) => {
        f!.setValue(2);
        return JSON.stringify(f!.changes);
      },
      expect: '"at":1000',
    },
  },
);
