import { warDockExample } from '../../lib/dock-example.js';

export default warDockExample(
  'DOCK-A05-F01',
  'Float a docked pane',
  'float() lifts a pane out of the layout into a floating panel.',
  {
    setup: ({ s, log, button }) => {
      button('Float Search', () => log(`floated: ${s.float('search')}`));
      button('Float Console', () =>
        log(
          `floated: ${s.float('console', { x: 80, y: 60, width: 300, height: 180 })}`,
        ),
      );
    },
    code: "button('Float Search', () => log(`floated: ${s.float('search')}`));\nbutton('Float Console', () => log(`floated: ${s.float('console', { x: 80, y: 60, width: 300, height: 180 })}`));",
  },
);
