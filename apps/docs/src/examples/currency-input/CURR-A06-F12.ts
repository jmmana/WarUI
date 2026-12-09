import { currencyDemo } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A06-F12',
  'Currency list from a server',
  'The selector is filled with the currencies the server allows.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['currency-selector', true],
        ['value', '10'],
      ],
    ],
    buttons: [
      [
        'Load currencies',
        async ([f]) => {
          f!.loading = true;
          const list = await new Promise<string[]>((done) =>
            setTimeout(() => done(['USD', 'BRL', 'CLP']), 200),
          );
          f!.allowedCurrencies = list.join(' ');
          f!.loading = false;
          return f!.currencies.join();
        },
      ],
    ],
    check: {
      run: async ([f]) => {
        f!.allowedCurrencies = 'USD BRL CLP';
        await f!.updateComplete;
        return f!.currencies.join();
      },
      expect: 'USD,BRL,CLP',
    },
  },
);
