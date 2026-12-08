import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A06-F07',
  'Undo and history of ranges',
  'Committed ranges can be undone and redone.',
  {
    setup: ({ s, log, button }) => {
      button('Change', () =>
        s.setRange(
          Math.round(Math.random() * 40),
          60 + Math.round(Math.random() * 40),
        ),
      );
      button('undo()', () => s.undo());
      button('redo()', () => s.redo());
      button('history', () => log(s.history));
    },
    code: "button('Change', () => s.setRange(Math.round(Math.random() * 40), 60 + Math.round(Math.random() * 40)));\nbutton('undo()', () => s.undo());\nbutton('redo()', () => s.redo());\nbutton('history', () => log(s.history));",
  },
);
