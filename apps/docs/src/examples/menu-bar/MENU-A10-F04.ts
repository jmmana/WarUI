import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
  'MENU-A10-F04',
  'State snapshot',
  'getState reports what is open and focused.',
  {
    setup: ({ bar, stage, log, button }) => {
      button('Open Edit', async () => {
        await bar.openMenu('edit');
        log(JSON.stringify(bar.getState()));
      });
      void stage;
    },
    code: "button('Open Edit', async () => { await bar.openMenu('edit'); log(JSON.stringify(bar.getState())); });",
  },
);
