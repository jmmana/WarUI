import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A07-F03',
  'Focus management',
  'Focus stays on the surface while strokes change.',
  {
    setup: async ({ s, log, button }) => {
      button('Focus, then sign', async () => {
        s.shadowRoot!.querySelector('svg')!.focus();
        s.addStroke([
          [60, 130],
          [120, 40],
          [180, 140],
          [260, 70],
          [340, 120],
          [420, 90],
        ]);
        await s.updateComplete;
        log(`focused: ${s.shadowRoot!.activeElement?.tagName.toLowerCase()}`);
      });
    },
    code: "button('Focus, then sign', async () => { s.shadowRoot!.querySelector('svg')!.focus(); s.addStroke([[60, 130], [120, 40], [180, 140], [260, 70], [340, 120], [420, 90]]); await s.updateComplete; log(`focused: ${s.shadowRoot!.activeElement?.tagName.toLowerCase()}`); });",
  },
);
