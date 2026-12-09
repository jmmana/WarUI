import { warDockExample } from '../../lib/dock-example.js';

export default warDockExample(
  'DOCK-A03-F05',
  'Middle-click to close',
  'Pressing the middle button on a tab closes it, without the browser autoscroll.',
  {
    attributes: [['middle-click-close', true]],
    setup: ({ s, log, button }) => {
      log('Middle-click a tab of the editor.');
      button('Toggle middle-click close', () => {
        s.middleClickClose = !s.middleClickClose;
        log(`middleClickClose: ${s.middleClickClose}`);
      });
    },
    code: "log('Middle-click a tab of the editor.');\nbutton('Toggle middle-click close', () => {\n  s.middleClickClose = !s.middleClickClose;\n  log(`middleClickClose: ${s.middleClickClose}`);\n});",
  },
);
