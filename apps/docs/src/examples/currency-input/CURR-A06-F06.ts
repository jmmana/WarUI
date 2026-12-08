import { currencyDemo } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A06-F06',
  'Input, change and commit events',
  'A change event follows each committed edit and a commit event the end of editing.',
  {
    fields: [[['locale', 'en-US']]],
    setup: ([f], _, { report }) => {
      const seen: string[] = [];
      for (const name of ['war-change', 'war-commit'])
        f!.addEventListener(name, () => {
          seen.push(name);
          report(seen.join(' '));
        });
    },
    check: { type: '7', expect: 'war-change war-commit' },
  },
);
