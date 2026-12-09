import { warSplitButtonFeature } from '../../lib/split-button-feature.js';

export default warSplitButtonFeature(
  'SPLIT-A05-F02',
  'WAI-ARIA role="menu" & role="menuitem" keyboard traversal',
  'The menu uses menu and menuitem roles with arrow-key traversal.',
  {
    setup: async ({ d, log, button }) => {
      button('Open with keyboard', () => d.show('keyboard'));
      button('Read roles', async () => {
        await d.show();
        log(
          [...d.shadowRoot!.querySelectorAll('[role]')].map((node) =>
            node.getAttribute('role'),
          ),
        );
      });
    },
    code: "button('Open with keyboard', () => d.show('keyboard'));\nbutton('Read roles', async () => { await d.show(); log([...d.shadowRoot!.querySelectorAll('[role]')].map((node) => node.getAttribute('role'))); });",
  },
);
