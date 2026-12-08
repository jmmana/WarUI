import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A08-F12',
  'Token export and strict style policies',
  'List the tokens. Styles are constructed style sheets.',
  {
    setup: ({ drop, log, button }) => {
      drop.style.setProperty('--war-popover-shadow', 'none');
      button('exportTokens()', () =>
        log(
          Object.entries(drop.exportTokens())
            .filter(([, v]) => v)
            .map(([k, v]) => `${k}: ${v}`)
            .join('\n'),
        ),
      );
    },
    code: "drop.style.setProperty('--war-popover-shadow', 'none');\nbutton('exportTokens()', () => log(Object.entries(drop.exportTokens()).filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join('\\n')));",
  },
);
