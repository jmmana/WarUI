import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A02-F10',
  'Grid and ruled backgrounds',
  'Grid or ruled lines help handwriting and are left out of exports.',
  {
    attributes: [['ruling', 'grid']],
    setup: ({ s, button }) => {
      for (const ruling of ['grid', 'ruled', ''] as const)
        button(ruling || 'plain', () => {
          s.ruling = ruling;
        });
      s.addStroke([
        [60, 130],
        [120, 40],
        [180, 140],
        [260, 70],
        [340, 120],
        [420, 90],
      ]);
    },
    code: "for (const ruling of ['grid', 'ruled', ''] as const) button(ruling || 'plain', () => { s.ruling = ruling; });\ns.addStroke([[60, 130], [120, 40], [180, 140], [260, 70], [340, 120], [420, 90]]);",
  },
);
