import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A05-F09',
  'High contrast and forced colours',
  'In forced-colours mode borders and dividers use system colours.',
  {
    setup: ({ d, doc, log, button }) => {
      d.split = true;
      d.defaultItem = 'new';
      button('Report the media query', () =>
        log(
          `forced-colors active: ${doc.defaultView?.matchMedia?.('(forced-colors: active)').matches}`,
        ),
      );
    },
    code: "d.split = true;\nd.defaultItem = 'new';\nbutton('Report the media query', () => log(`forced-colors active: ${doc.defaultView?.matchMedia?.('(forced-colors: active)').matches}`));",
  },
);
