import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A03-F12',
  'Programmatic API',
  'show, hide and toggle are methods that return whether they succeeded.',
  {
    setup: async ({ d, log, button }) => {
      button('show()', async () => log(`show: ${await d.show()}`));
      button('hide()', async () => log(`hide: ${await d.hide()}`));
      button('toggle()', async () => log(`toggle: ${await d.toggle()}`));
    },
    code: "button('show()', async () => log(`show: ${await d.show()}`));\nbutton('hide()', async () => log(`hide: ${await d.hide()}`));\nbutton('toggle()', async () => log(`toggle: ${await d.toggle()}`));",
  },
);
