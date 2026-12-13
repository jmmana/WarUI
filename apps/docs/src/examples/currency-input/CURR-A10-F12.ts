import { warCurrencyTestUtils as utils } from '@warlockcode/warui/testing';
import { currencyDemo } from '../../lib/currency-input-demo.js';
import { currencyTestRecipes } from '../../lib/currency-testing.js';

export default currencyDemo(
  'CURR-A10-F12',
  'Testing utilities per framework',
  'warCurrencyTestUtils types, chooses a currency and reads the formatted text without internal selectors; recipes show it for each framework.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['currency-selector', true],
        ['allowed-currencies', 'USD EUR'],
      ],
    ],
    buttons: [
      [
        'typeAmount("1234.5")',
        async ([f]) => {
          await utils.typeAmount(f!, '1234.5');
          return `typeAmount -> text ${utils.text(f!)}, amount ${utils.amount(f!)}`;
        },
      ],
      [
        'chooseCurrency("EUR")',
        async ([f]) => {
          await utils.chooseCurrency(f!, 'EUR');
          return `chooseCurrency -> ${f!.currency}, text ${utils.text(f!)}`;
        },
      ],
    ],
    sources: {
      html: currencyTestRecipes.plain,
      react: currencyTestRecipes.react,
      angular: currencyTestRecipes.angular,
      vue: currencyTestRecipes.vue,
      blazor: currencyTestRecipes.blazor,
    },
    check: {
      run: async ([f]) => {
        await utils.typeAmount(f!, '1234.5');
        return `text ${utils.text(f!)} amount ${utils.amount(f!)}`;
      },
      expect: 'amount 1234.50',
    },
  },
);
