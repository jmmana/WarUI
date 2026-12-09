import { warDockExample } from '../../lib/dock-example.js';

export default warDockExample(
  'DOCK-A05-F03',
  'Move a floating panel',
  'Drag the title bar of a floating panel to move it.',
  {
    setup: ({ s, log, button }) => {
      s.float('search', { x: 40, y: 40, width: 280, height: 180 });
      button('Read geometry', () =>
        log(JSON.stringify(s.getLayout()?.['floating'])),
      );
    },
    code: "s.float('search', { x: 40, y: 40, width: 280, height: 180 });\nbutton('Read geometry', () => log(JSON.stringify(s.getLayout()?.['floating'])));",
  },
);
