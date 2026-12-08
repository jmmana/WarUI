import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A11-F10',
  'Test hooks and stable selectors',
  'Stable test ids, a state snapshot and an event log help tests.',
  {
    attributes: [
      ['label', 'Hooks'],
      ['test-id', 'login'],
    ],
    setup: ({ g, log, button }) => {
      button('getState()', () => log(g.getState()));
      button('eventLog', () => log(g.eventLog.slice(-3).map((e) => e.type)));
      button('ids', () =>
        log(
          [...g.shadowRoot!.querySelectorAll('[data-testid]')].map((n) =>
            n.getAttribute('data-testid'),
          ),
        ),
      );
    },
    code: "button('getState()', () => log(g.getState()));\nbutton('eventLog', () => log(g.eventLog.slice(-3).map((e) => e.type)));\nbutton('ids', () => log([...g.shadowRoot!.querySelectorAll('[data-testid]')].map((n) => n.getAttribute('data-testid'))));",
  },
);
