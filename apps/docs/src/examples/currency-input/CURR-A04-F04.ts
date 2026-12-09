import { currencyDemo, state } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A04-F04',
  'Drag to scrub',
  'Drag the label sideways to change the amount; arrow keys do the same.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['scrub', true],
        ['value', '10'],
      ],
    ],
    readout: state,
    check: {
      run: ([f]) => {
        const label = f!.shadowRoot!.querySelector('[part~="label"]')!;
        label.dispatchEvent(
          new PointerEvent('pointerdown', { clientX: 0, bubbles: true }),
        );
        label.dispatchEvent(
          new PointerEvent('pointermove', { clientX: 40, bubbles: true }),
        );
        label.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }));
      },
      expect: 'value=15',
    },
  },
);
