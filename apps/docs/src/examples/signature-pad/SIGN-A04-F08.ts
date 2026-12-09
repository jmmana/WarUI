import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A04-F08',
  'Validation rules',
  'min-length and min-strokes reject weak signatures with a message.',
  {
    attributes: [
      ['min-length', '200'],
      ['min-strokes', '2'],
    ],
    setup: async ({ s, log, button }) => {
      button('One short mark', () => {
        s.clear();
        s.addStroke([
          [10, 10],
          [40, 10],
        ]);
        s.touched = true;
      });
      button('Two long strokes', () => {
        s.clear();
        s.addStroke([
          [20, 40],
          [400, 90],
        ]);
        s.addStroke([
          [20, 120],
          [400, 60],
        ]);
      });
      button('Message', async () => {
        await s.updateComplete;
        log(s.validationText || 'valid');
      });
    },
    code: "button('One short mark', () => { s.clear(); s.addStroke([[10, 10], [40, 10]]); s.touched = true; });\nbutton('Two long strokes', () => { s.clear(); s.addStroke([[20, 40], [400, 90]]); s.addStroke([[20, 120], [400, 60]]); });\nbutton('Message', async () => { await s.updateComplete; log(s.validationText || \"valid\"); });",
  },
);
