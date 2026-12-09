import { currencyDemo } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A11-F07',
  'Loading and empty states',
  'A loading field is busy and an empty one says what is missing.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['loading', true],
        ['label', 'Loading'],
      ],
      [
        ['locale', 'en-US'],
        ['empty-content', 'No amount yet'],
        ['label', 'Empty'],
      ],
    ],

    check: {
      run: ([a, b]) =>
        `${a!.shadowRoot!.querySelector('input')!.getAttribute('aria-busy')} ${b!.shadowRoot!.querySelector('[part=empty]')!.textContent!.trim()}`,
      expect: 'true',
    },
  },
);
