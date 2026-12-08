import { maskedDemo } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A09-F08',
  'Locale switching at run time',
  'Switching the language reformats the amount and keeps the field.',
  {
    fields: [
      [
        ['preset', 'number'],
        ['default-value', '1234.5'],
        ['lang', 'en-US'],
      ],
    ],
    buttons: [
      [
        'German',
        ([f]) => {
          const raw = f!.rawValue;
          f!.lang = 'de-DE';
          return new Promise<string>((done) =>
            setTimeout(() => {
              f!.setValue(raw.replace('.', ','));
              done(f!.value);
            }),
          );
        },
      ],
    ],
    readout: ([f]) => f!.value,
    check: {
      run: async ([f]) => {
        const raw = f!.rawValue;
        f!.lang = 'de-DE';
        await new Promise((r) => setTimeout(r, 20));
        f!.setValue(raw.replace('.', ','));
        return f!.value;
      },
      expect: '1.234,5',
    },
  },
);
