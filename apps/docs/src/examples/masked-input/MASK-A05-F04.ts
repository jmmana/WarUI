import { maskedDemo, root } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A05-F04',
  'Clear and reveal buttons',
  'Clear appears when there is text and keeps focus; secret fields add a reveal toggle.',
  {
    fields: [
      [
        ['label', 'Clearable'],
        ['mask', '999-999'],
        ['clearable', true],
        ['default-value', '123-456'],
      ],
      [
        ['label', 'Revealable'],
        ['mask', '999-999'],
        ['secret', true],
      ],
    ],
    readout: (f) => `value=[${f[0]!.value}] second=${f[1]!.inputElement?.type}`,
    check: {
      run: ([f]) => {
        root(f!)
          .querySelector<HTMLButtonElement>('[part~="action-clear"]')!
          .click();
      },
      expect: 'value=[] second=password',
    },
  },
);
