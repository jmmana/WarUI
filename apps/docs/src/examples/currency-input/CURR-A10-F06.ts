import { bindCurrencyForm } from '@warlockcode/warui';
import { currencyDemo, enter } from '../../lib/currency-input-demo.js';
import { currencyFormRecipes } from '../../lib/currency-forms.js';

export default currencyDemo(
  'CURR-A10-F06',
  'Forms library integration',
  'bindCurrencyForm gives a form library the money value, change and blur callbacks, dirty and touched state, and reset, with no glue code.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['name', 'order.total'],
        ['value', '10'],
      ],
    ],
    setup: ([f], _, { report }) => {
      const binding = bindCurrencyForm(f!, {
        onChange: () => show(),
        onBlur: () => show(),
      });
      const show = () =>
        report(
          `${JSON.stringify({ order: { total: binding.value } })} dirty=${binding.dirty} touched=${binding.touched}`,
        );
      show();
    },
    buttons: [['Type 25.5', ([f]) => enter(f!, '25.5')]],
    sources: {
      html: currencyFormRecipes.plain,
      react: currencyFormRecipes['react-hook-form'],
      angular: currencyFormRecipes['angular-forms'],
      vue: currencyFormRecipes['vee-validate'],
    },
    check: {
      type: '25.5',
      expect: 'dirty=true touched=true',
    },
  },
);
