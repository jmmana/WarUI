import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A08-F12',
  'Token export and strict style policies',
  'List the current token values. Styles use constructed style sheets, so no inline style element is needed.',
  {
    setup: ({ pop, log, button }) => {
      pop.style.setProperty('--war-popover-radius', '4px');
      button('exportTokens()', () =>
        log(
          Object.entries(pop.exportTokens())
            .filter(([, v]) => v)
            .map(([k, v]) => `${k}: ${v}`)
            .join('\n'),
        ),
      );
    },
    code: "pop.style.setProperty('--war-popover-radius', '4px');\nbutton('exportTokens()', () => log(Object.entries(pop.exportTokens()).filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join('\\n')));",
  },
);
