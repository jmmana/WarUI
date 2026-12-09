import { currencyDemo } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A10-F10',
  'Micro-frontend and multiple versions',
  'The element can be registered a second time under another prefix, so two versions can live together.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['value', '1234.5'],
      ],
    ],
    setup: ([f], target, { library, report }) => {
      const view = target.ownerDocument.defaultView!;
      if (!view.customElements.get('mfe-currency-input'))
        view.customElements.define(
          'mfe-currency-input',
          class extends library.WarCurrencyInput {},
        );
      const other = target.ownerDocument.createElement(
        'mfe-currency-input',
      ) as InstanceType<typeof library.WarCurrencyInput>;
      other.label = 'Second registration';
      other.value = 5;
      f!.after(other);
      report('war-currency-input and mfe-currency-input');
    },
    check: { expect: 'mfe-currency-input' },
  },
);
