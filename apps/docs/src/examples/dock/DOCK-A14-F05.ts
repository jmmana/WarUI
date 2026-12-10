import { warDockExample } from '../../lib/dock-example.js';

export default warDockExample(
  'DOCK-A14-F05',
  'Accessible names for dividers',
  'Every divider has an accessible name, translated with the messages of the component.',
  {
    setup: ({ s, log, button }) => {
      button('Read names', () =>
        log(
          Array.from(s.shadowRoot?.querySelectorAll('[role=separator]') ?? [])
            .map((d) => d.getAttribute('aria-label'))
            .join(', '),
        ),
      );
      button('Spanish', () => {
        s.locale = 'es';
      });
    },
    code: "button('Read names', () => log(Array.from(s.shadowRoot?.querySelectorAll('[role=separator]') ?? []).map((d) => d.getAttribute('aria-label')).join(', ')));\nbutton('Spanish', () => { s.locale = 'es'; });",
  },
);
