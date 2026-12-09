import { currencyDemo } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A05-F07',
  'Flags and currency icons',
  'A flag adornment follows the chosen currency.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['currency-selector', true],
        ['value', '10'],
      ],
    ],
    readout: ([f]) => f!.startAdornment,
    setup: ([f]) => {
      const flags: Record<string, string> = {
        USD: '🇺🇸',
        EUR: '🇪🇺',
        GBP: '🇬🇧',
        JPY: '🇯🇵',
        CHF: '🇨🇭',
        COP: '🇨🇴',
        MXN: '🇲🇽',
      };
      const show = () => {
        f!.startAdornment = flags[f!.currency] ?? f!.currency;
      };
      f!.addEventListener('war-currency-change', () => setTimeout(show));
      show();
    },
    check: {
      run: ([f]) => {
        f!.changeCurrency('JPY');
      },
      expect: '🇯🇵',
    },
  },
);
