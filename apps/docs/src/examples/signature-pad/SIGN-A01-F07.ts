import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A01-F07',
  'Undo and redo',
  'Undo and redo step through changes, with buttons or Ctrl+Z.',
  {
    attributes: [['history-limit', '20']],
    setup: async ({ s, log, button }) => {
      s.addStroke([
        [60, 130],
        [120, 40],
        [180, 140],
        [260, 70],
        [340, 120],
        [420, 90],
      ]);
      button('Undo', () => s.undo());
      button('Redo', () => s.redo());
      button('Count strokes', async () => {
        await s.updateComplete;
        log(`${s.getState().strokes} strokes`);
      });
    },
    code: "s.addStroke([[60, 130], [120, 40], [180, 140], [260, 70], [340, 120], [420, 90]]);\nbutton('Undo', () => s.undo());\nbutton('Redo', () => s.redo());\nbutton('Count strokes', async () => { await s.updateComplete; log(`${s.getState().strokes} strokes`); });",
  },
);
