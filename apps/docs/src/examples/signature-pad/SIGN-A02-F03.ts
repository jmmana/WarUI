import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A02-F03',
  'Background colour and image',
  'A background colour or image; exports include the colour only when asked.',
  {
    attributes: [
      ['background', '#fef9c3'],
      ['pen-color', '#111827'],
    ],
    setup: ({ s, log, button }) => {
      s.addStroke([
        [60, 130],
        [120, 40],
        [180, 140],
        [260, 70],
        [340, 120],
        [420, 90],
      ]);
      button('Paper image', () => {
        s.backgroundImage =
          'data:image/svg+xml,' +
          encodeURIComponent(
            '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20"><circle cx="2" cy="2" r="1" fill="#999"/></svg>',
          );
      });
      button('Export with background', () =>
        log(
          `rect included: ${s.toSVG({ background: true }).includes('<rect')}`,
        ),
      );
      button('Export transparent', () =>
        log(`rect included: ${s.toSVG().includes('<rect')}`),
      );
    },
    code: 's.addStroke([[60, 130], [120, 40], [180, 140], [260, 70], [340, 120], [420, 90]]);\nbutton(\'Paper image\', () => { s.backgroundImage = \'data:image/svg+xml,\' + encodeURIComponent(\'<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20"><circle cx="2" cy="2" r="1" fill="#999"/></svg>\'); });\nbutton(\'Export with background\', () => log(`rect included: ${s.toSVG({ background: true }).includes(\'<rect\')}`));\nbutton(\'Export transparent\', () => log(`rect included: ${s.toSVG().includes(\'<rect\')}`));',
  },
);
