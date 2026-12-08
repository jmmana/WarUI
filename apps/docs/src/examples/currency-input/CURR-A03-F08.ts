import { currencyDemo } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A03-F08',
  'Asynchronous validation',
  'A pretend server check runs after a pause with a pending state; outdated answers are ignored.',
  {
    fields: [[['locale', 'en-US']]],
    props: () => ({
      asyncValidator: (v: number | null) =>
        new Promise<string | null>((done) =>
          setTimeout(
            () => done(v !== null && v > 500 ? 'Not enough credit' : null),
            20,
          ),
        ),
    }),
    readout: ([f]) => `pending=${f!.pending} ${f!.validationText}`,
    check: {
      type: '999',
      run: async ([f]) => {
        await new Promise((r) => setTimeout(r, 600));
        return f!.validationText;
      },
      expect: 'Not enough credit',
    },
  },
);
