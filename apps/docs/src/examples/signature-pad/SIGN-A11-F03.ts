import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A11-F03',
  'Incremental updates and animation',
  'Only the new stroke is added to the drawing; earlier ones are reused.',
  {
    setup: async ({ s, log, button }) => {
      s.addStroke([
        [60, 130],
        [120, 40],
        [180, 140],
        [260, 70],
        [340, 120],
        [420, 90],
      ]);
      button('Add one and compare', async () => {
        await s.updateComplete;
        const first = s.shadowRoot!.querySelector('[part=ink] > g');
        s.addStroke([
          [60, 130],
          [120, 40],
          [180, 140],
          [260, 70],
          [340, 120],
          [420, 90],
        ]);
        await s.updateComplete;
        log(
          `first stroke node reused: ${first === s.shadowRoot!.querySelector('[part=ink] > g')}`,
        );
      });
    },
    code: "s.addStroke([[60, 130], [120, 40], [180, 140], [260, 70], [340, 120], [420, 90]]);\nbutton('Add one and compare', async () => { await s.updateComplete; const first = s.shadowRoot!.querySelector('[part=ink] > g'); s.addStroke([[60, 130], [120, 40], [180, 140], [260, 70], [340, 120], [420, 90]]); await s.updateComplete; log(`first stroke node reused: ${first === s.shadowRoot!.querySelector('[part=ink] > g')}`); });",
  },
);
