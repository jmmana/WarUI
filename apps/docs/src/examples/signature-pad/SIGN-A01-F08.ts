import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A01-F08',
  'Clear and start over',
  'Clear asks for a second press and raises a cancelable event.',
  {
    attributes: [['confirm-clear', true]],
    setup: async ({ s, log, button }) => {
      s.addStroke([
        [60, 130],
        [120, 40],
        [180, 140],
        [260, 70],
        [340, 120],
        [420, 90],
      ]);
      button('Count strokes', async () => {
        await s.updateComplete;
        log(`${s.getState().strokes} strokes`);
      });
    },
    code: "s.addStroke([[60, 130], [120, 40], [180, 140], [260, 70], [340, 120], [420, 90]]);\nbutton('Count strokes', async () => { await s.updateComplete; log(`${s.getState().strokes} strokes`); });",
  },
);
