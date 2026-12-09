import { currencyDemo } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A08-F11',
  'Scoped theming and inheritance',
  'Tokens set on a container theme the fields inside it and no others.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['label', 'Themed'],
        ['value', '1'],
      ],
      [
        ['locale', 'en-US'],
        ['label', 'Default'],
        ['value', '1'],
      ],
    ],
    setup: ([a]) => {
      a!.style.setProperty('--war-color-primary', '#be123c');
      a!.style.setProperty('--war-color-border', '#be123c');
    },
    check: {
      run: ([a, b]) =>
        `${a!.style.getPropertyValue('--war-color-border')}|${b!.style.getPropertyValue('--war-color-border')}`,
      expect: '#be123c|',
    },
  },
);
