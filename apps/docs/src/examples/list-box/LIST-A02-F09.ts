import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A02-F09',
  'Pointer and touch behaviour',
  'Choose whether a click or double click activates, and whether hover moves the active option.',
  {
    attributes: [['label', 'Gestures']],
    setup: ({ s, button }) => {
      button('Activate on click', () => {
        s.activateOn = 'click';
      });
      button('Activate on double click', () => {
        s.activateOn = 'dblclick';
      });
      button('Hover activates', () => {
        s.hoverActivates = !s.hoverActivates;
      });
    },
    code: "button('Activate on click', () => { s.activateOn = 'click'; });\nbutton('Activate on double click', () => { s.activateOn = 'dblclick'; });\nbutton('Hover activates', () => { s.hoverActivates = !s.hoverActivates; });",
  },
);
