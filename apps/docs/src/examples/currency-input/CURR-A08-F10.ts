import { currencyDemo, part } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A08-F10',
  'Focus and interaction styles',
  'Focus, hover and typing states can be styled from outside through state attributes and parts.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['value', '1234.5'],
      ],
    ],
    setup: (_, target) => {
      const style = target.ownerDocument.createElement('style');
      style.textContent =
        'war-currency-input[focused]::part(input) { outline: 3px dashed currentColor } war-currency-input::part(input):hover { border-style: dotted }';
      target.append(style);
    },
    check: {
      run: async ([f]) => {
        f!.focus();
        await f!.updateComplete;
        return `focused=${f!.hasAttribute('focused')}`;
      },
      expect: 'focused=true',
    },
  },
);
