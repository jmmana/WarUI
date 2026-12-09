import { currencyDemo } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A10-F02',
  'React integration',
  'The React wrapper mounts and React state follows onChange.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['value', '10'],
      ],
    ],
    setup: ([f], target) => {
      const host = target.ownerDocument.createElement('div');
      f!.replaceWith(host);
      void (async () => {
        const [{ WarCurrencyInput }, React, { createRoot }] = await Promise.all(
          [
            import('@warlockcode/warui-react'),
            import('react'),
            import('react-dom/client'),
          ],
        );
        function App() {
          const [value, setValue] = React.useState<number | null>(10);
          return React.createElement(
            'div',
            null,
            React.createElement(WarCurrencyInput, {
              label: 'React amount',
              value,
              onChange: (event: Event) =>
                setValue(
                  (event as CustomEvent<{ value: number | null }>).detail.value,
                ),
            } as never),
            React.createElement('p', null, `React state: ${value}`),
          );
        }
        createRoot(host).render(React.createElement(App));
      })();
    },
    check: {
      run: async () => {
        for (
          let n = 0;
          n < 100 && !document.body.textContent!.includes('React state: 10');
          n++
        )
          await new Promise((r) => setTimeout(r, 20));
        return document.body.textContent!;
      },
      expect: 'React state: 10',
    },
  },
);
