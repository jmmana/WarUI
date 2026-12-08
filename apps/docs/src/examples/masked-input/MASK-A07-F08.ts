import { maskedDemo, part, root } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A07-F08',
  'Tooltips and hover content',
  'Help is a button next to the label that opens on click or Enter and closes with Escape, never on hover only.',
  {
    fields: [
      [
        ['mask', 'aa-999'],
        ['info-hint', 'Two letters from your badge, then three digits'],
      ],
    ],
    readout: ([f]) => part(f!, 'info-text') || 'closed',
    check: {
      run: async ([f]) => {
        root(f!)
          .querySelector<HTMLButtonElement>('[part~="info-hint"]')!
          .click();
        await f!.updateComplete;
        return part(f!, 'info-text');
      },
      expect: 'Two letters from your badge',
    },
  },
);
