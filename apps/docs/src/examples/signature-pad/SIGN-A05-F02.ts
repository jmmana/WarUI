import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A05-F02',
  'Stroke replay and animation',
  'Replay with the original order, at a chosen speed, with pause.',
  {
    setup: ({ s, button }) => {
      s.addStroke([
        [60, 130],
        [120, 40],
        [180, 140],
        [260, 70],
        [340, 120],
        [420, 90],
      ]);
      s.addStroke([
        [60, 160],
        [120, 40],
        [180, 140],
        [260, 70],
        [340, 120],
        [420, 90],
      ]);
      button('Replay slow', () => s.replay(0.1));
      button('Replay fast', () => s.replay(1));
      button('Pause', () => s.pause());
    },
    code: "s.addStroke([[60, 130], [120, 40], [180, 140], [260, 70], [340, 120], [420, 90]]);\ns.addStroke([[60, 160], [120, 40], [180, 140], [260, 70], [340, 120], [420, 90]]);\nbutton('Replay slow', () => s.replay(0.1));\nbutton('Replay fast', () => s.replay(1));\nbutton('Pause', () => s.pause());",
  },
);
