import { currencyDemo } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A11-F05',
  'Debounce and batching of events',
  'live-update with debounce reports one change after typing pauses.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['live-update', true],
        ['debounce', '300'],
      ],
    ],
    setup: ([f], _, { report }) => {
      let n = 0;
      f!.addEventListener('war-change', () => report(`changes: ${++n}`));
    },
    check: {
      run: async ([f]) => {
        const i = f!.shadowRoot!.querySelector('input')!;
        i.focus();
        for (const v of ['1', '12', '123']) {
          i.value = v;
          i.dispatchEvent(new Event('input'));
        }
        await new Promise((r) => setTimeout(r, 350));
      },
      expect: 'changes: 1',
    },
  },
);
