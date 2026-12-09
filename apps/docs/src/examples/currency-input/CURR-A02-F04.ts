import { currencyDemo, state } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A02-F04',
  'Caret preservation',
  'Typing in the middle regroups the number and the caret stays beside the same digit.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['live-format', true],
        ['value', '1234'],
      ],
    ],
    readout: state,
    check: {
      run: ([f]) => {
        const i = f!.shadowRoot!.querySelector('input')!;
        i.focus();
        i.value = '19234';
        i.setSelectionRange(2, 2);
        i.dispatchEvent(new Event('input', { bubbles: true }));
        return `${i.value} caret ${i.selectionStart}`;
      },
      expect: '19,234 caret 2',
    },
  },
);
