import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A01-F05',
  'Pen colour and thickness',
  'Colour and thickness presets apply to new strokes.',
  {
    attributes: [
      ['colors', '#111827 #1d4ed8 #b91c1c'],
      ['widths', '1 3 6'],
    ],
    setup: async ({ s, log, button }) => {
      button('Count strokes', async () => {
        await s.updateComplete;
        log(`${s.getState().strokes} strokes`);
      });
    },
    code: "button('Count strokes', async () => { await s.updateComplete; log(`${s.getState().strokes} strokes`); });",
  },
);
