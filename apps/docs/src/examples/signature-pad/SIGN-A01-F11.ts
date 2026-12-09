import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A01-F11',
  'Programmatic drawing',
  'addStroke and setStrokes draw from code and reject unusable points.',
  {
    setup: ({ s, log, button }) => {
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
      button('Add bad points', () =>
        log(`accepted ${s.addStroke([[NaN, 1]])}`),
      );
      button('Replay', () => s.replay());
    },
    code: "button('Add a stroke', () => { s.addStroke([[60, 130], [120, 40], [180, 140], [260, 70], [340, 120], [420, 90]]); });\nbutton('Add bad points', () => log(`accepted ${s.addStroke([[NaN, 1]])}`));\nbutton('Replay', () => s.replay());",
  },
);
