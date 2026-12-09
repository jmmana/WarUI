import { currencyDemo } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A08-F09',
  'Custom icons and slots',
  'Your own icons or text go in the start and end slots.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['value', '5'],
      ],
    ],
    setup: ([f]) => {
      const icon = f!.ownerDocument.createElement('span');
      icon.slot = 'start';
      icon.textContent = '💶';
      f!.append(icon);
    },
    readout: ([f]) => f!.querySelector('[slot="start"]')?.textContent ?? '',
    check: { expect: '💶' },
  },
);
