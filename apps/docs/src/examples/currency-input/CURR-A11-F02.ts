import { currencyDemo } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A11-F02',
  'Many fields on one page',
  'Add a hundred fields and see how long they take.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['value', '1234.5'],
      ],
    ],
    buttons: [
      [
        'Add 100 fields',
        async ([f]) => {
          const start = performance.now();
          const list = Array.from({ length: 100 }, (_, n) =>
            Object.assign(
              f!.ownerDocument.createElement('war-currency-input'),
              { value: n, label: `Row ${n}` },
            ),
          );
          f!.after(...list);
          await Promise.all(list.map((x) => x.updateComplete));
          return `100 fields in ${Math.round(performance.now() - start)} ms`;
        },
      ],
    ],
    check: {
      run: async ([f]) => {
        const x = f!.ownerDocument.createElement('war-currency-input');
        f!.after(x);
        await x.updateComplete;
        return String(f!.parentElement!.children.length > 1);
      },
      expect: 'true',
    },
  },
);
