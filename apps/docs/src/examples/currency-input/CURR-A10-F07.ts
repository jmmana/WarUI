import { currencyDemo } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A10-F07',
  'Server-side rendering and hydration',
  'The server sends the definition as JSON and the browser builds the same field from it.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['value', '1234.5'],
      ],
    ],
    buttons: [
      [
        'Rebuild from server data',
        ([f]) => {
          const data = JSON.stringify(f!.toDefinition());
          const copy = f!.ownerDocument
            .createElement('war-currency-input')
            .fromDefinition(JSON.parse(data) as Record<string, unknown>);
          f!.after(copy);
          return data.slice(0, 200);
        },
      ],
    ],
    check: {
      run: ([f]) => JSON.stringify(f!.toDefinition()),
      expect: '"value":1234.5',
    },
  },
);
