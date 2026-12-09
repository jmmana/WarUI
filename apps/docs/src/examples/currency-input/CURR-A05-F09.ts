import { currencyDemo } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A05-F09',
  'Table cell mode',
  'Compact cells commit with Enter and ask the host to move down.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['cell', true],
        ['value', '10'],
        ['label', 'Row 1'],
      ],
      [
        ['locale', 'en-US'],
        ['cell', true],
        ['value', '20'],
        ['label', 'Row 2'],
      ],
    ],
    setup: (fields, _, { report }) => {
      for (const f of fields)
        f.addEventListener('war-cell-move', (event) =>
          report(
            `move ${(event as CustomEvent<{ direction: string }>).detail.direction}`,
          ),
        );
    },
    check: {
      run: ([f]) => {
        f!
          .shadowRoot!.querySelector('input')!
          .dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
      },
      expect: 'move down',
    },
  },
);
