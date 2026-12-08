import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A04-F09',
  'Persistence of choice',
  'storageKey keeps the selection in the browser.',
  {
    setup: ({ d, log, button }) => {
      d.storageKey = 'docs-persist';
      d.selectable = true;
      button('Show stored data', () =>
        log(
          localStorage.getItem('war-dropdown:docs-persist') ??
            'nothing stored yet',
        ),
      );
    },
    code: "d.storageKey = 'docs-persist';\nd.selectable = true;\nbutton('Show stored data', () => log(localStorage.getItem('war-dropdown:docs-persist') ?? 'nothing stored yet'));",
  },
);
