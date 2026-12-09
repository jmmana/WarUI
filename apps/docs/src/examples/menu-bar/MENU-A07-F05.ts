import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
  'MENU-A07-F05',
  'Data as text alternative',
  'describe() lists the whole menu.',
  {
    setup: ({ bar, log, button }) => {
      button('describe()', () => log(bar.describe()));
    },
    code: "button('describe()', () => log(bar.describe()));",
  },
);
