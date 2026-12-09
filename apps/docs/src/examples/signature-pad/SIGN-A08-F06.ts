import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A08-F06',
  'State attributes for styling',
  'State is reflected as attributes that CSS can select.',
  {
    setup: async ({ s, stage, log, button, el }) => {
      stage.append(
        el('style', 'war-signature-pad[dirty] { outline: 2px solid #0f766e }'),
      );
      button('Sign', () => {
        s.addStroke([
          [60, 130],
          [120, 40],
          [180, 140],
          [260, 70],
          [340, 120],
          [420, 90],
        ]);
      });
      button('Read attributes', async () => {
        await s.updateComplete;
        log([...s.attributes].map((a) => a.name).join(' '));
      });
    },
    code: "stage.append(el('style', 'war-signature-pad[dirty] { outline: 2px solid #0f766e }'));\nbutton('Sign', () => { s.addStroke([[60, 130], [120, 40], [180, 140], [260, 70], [340, 120], [420, 90]]); });\nbutton('Read attributes', async () => { await s.updateComplete; log([...s.attributes].map((a) => a.name).join(' ')); });",
  },
);
