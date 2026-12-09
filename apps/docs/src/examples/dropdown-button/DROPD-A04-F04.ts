import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A04-F04',
  'Hidden items by rule',
  'Entries marked hidden, or refused by itemRule, are not shown.',
  {
    setup: ({ d, log, button }) => {
      let admin = false;
      d.itemRule = (item) => item.id !== 'delete' || admin;
      button('Toggle administrator', () => {
        admin = !admin;
        d.requestUpdate();
        log(`administrator: ${admin}`);
      });
    },
    code: "let admin = false;\nd.itemRule = (item) => item.id !== 'delete' || admin;\nbutton('Toggle administrator', () => { admin = !admin; d.requestUpdate(); log(`administrator: ${admin}`); });",
  },
);
