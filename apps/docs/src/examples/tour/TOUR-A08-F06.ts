import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A08-F06',
  'State attributes for styling',
  'State is reflected on attributes that styles and tests can read.',
  {
    setup: ({ s, log, button, show }) => {
      show();
      button('Read attributes', () =>
        log(
          [...s.shadowRoot!.querySelectorAll('[data-state]')]
            .map((node) => node.getAttribute('data-state'))
            .join(', '),
        ),
      );
      button('Change', () => {
        if (!s.next()) s.start();
      });
    },
    code: "show();\nbutton('Read attributes', () => log([...s.shadowRoot!.querySelectorAll('[data-state]')].map((node) => node.getAttribute('data-state')).join(', ')));\nbutton('Change', () => { if (!s.next()) s.start(); });",
  },
);
