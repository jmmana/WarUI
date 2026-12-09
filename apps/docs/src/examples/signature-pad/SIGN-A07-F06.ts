import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A07-F06',
  'Item-level semantics',
  'The text version names each stroke with its position and size.',
  {
    attributes: [['text-alternative', 'visible']],
    setup: async ({ s, log, button }) => {
      button('Add a stroke', () => {
        s.addStroke([
          [60, 130],
          [120, 40],
          [180, 140],
          [260, 70],
          [340, 120],
          [420, 90],
        ]);
      });
      button('Read strokes', async () => {
        await s.updateComplete;
        log(s.asText().join('. '));
      });
    },
    code: "button('Add a stroke', () => { s.addStroke([[60, 130], [120, 40], [180, 140], [260, 70], [340, 120], [420, 90]]); });\nbutton('Read strokes', async () => { await s.updateComplete; log(s.asText().join('. ')); });",
  },
);
