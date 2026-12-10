import { warDockExample } from '../../lib/dock-example.js';

export default warDockExample(
  'DOCK-A03-F09',
  'Maximize and restore a group',
  'A group can fill the whole manager and go back; Escape restores it.',
  {
    attributes: [['maximizable', true]],
    setup: ({ s, log, button }) => {
      button('Maximize editor', () => s.maximize('editor'));
      button('Restore', () => s.maximize(null));
    },
    code: "button('Maximize editor', () => s.maximize('editor'));\nbutton('Restore', () => s.maximize(null));",
  },
);
