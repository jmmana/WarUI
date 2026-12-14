import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
  'MENU-A10-F06',
  'Test utilities',
  'menuBarTestUtils opens and chooses items by visible name.',
  {
    setup: ({ bar, stage, log, button }) => {
      button('List top level', () =>
        log(bar.shadowRoot?.querySelectorAll('[data-top]').length + ' items'),
      );
      void stage;
    },
    code: "button('List top level', () => log(bar.shadowRoot?.querySelectorAll('[data-top]').length + ' items'));",
  },
);
