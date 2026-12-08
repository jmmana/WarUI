import { maskedDemo, state } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A04-F08',
  'Input sanitising',
  'Control characters, zero-width text and markup are removed from typed or pasted text.',
  {
    fields: [[['mask', '*****************']]],
    buttons: [
      [
        'Paste dirty text',
        ([f], lib) =>
          lib.warMaskedInputTestUtils.paste(f!, '<b>he​llo</b>\u0007'),
      ],
    ],
    readout: state,
    check: {
      run: ([f], lib) =>
        lib.warMaskedInputTestUtils.paste(f!, '<b>he​llo</b>\u0007'),
      expect: 'value=hello raw=hello',
    },
  },
);
