import { currencyDemo, state } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A07-F04',
  'Focus management',
  'Focus stays on the field after clearing and moves to it when the value is invalid.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['required', true],
      ],
    ],
    buttons: [['Report validity', ([f]) => f!.reportValidity()]],
    readout: state,
    check: {
      run: ([f]) => {
        f!.reportValidity();
        return `focused=${f!.shadowRoot!.activeElement?.localName}`;
      },
      expect: 'focused=input',
    },
  },
);
