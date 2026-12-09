import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A05-F12',
  'Testing and debugging helpers',
  'addStroke, undo, getState and getStrokes drive tests and debugging.',
  {
    setup: ({ s, log, button }) => {
      button('Draw', () => {
        s.addStroke([
          [60, 130],
          [120, 40],
          [180, 140],
          [260, 70],
          [340, 120],
          [420, 90],
        ]);
      });
      button('Undo', () => s.undo());
      button('Debug view', () => {
        log(JSON.stringify(s.getState()));
        log(
          s
            .getStrokes()
            .map((x) => `${x.points.length} points`)
            .join(),
        );
      });
    },
    code: "button('Draw', () => { s.addStroke([[60, 130], [120, 40], [180, 140], [260, 70], [340, 120], [420, 90]]); });\nbutton('Undo', () => s.undo());\nbutton('Debug view', () => { log(JSON.stringify(s.getState())); log(s.getStrokes().map((x) => `${x.points.length} points`).join()); });",
  },
);
