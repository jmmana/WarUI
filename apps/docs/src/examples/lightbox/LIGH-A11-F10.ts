import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A11-F10',
  'Test hooks and stable selectors',
  'data-testid, getState and eventLog give stable hooks.',
  {
    attributes: [
      ['mode', 'dock'],
      ['data-testid', 'viewer'],
    ],
    setup: ({ s, log, button }) => {
      button('Snapshot', () => {
        s.open(1);
        log(s.shadowRoot!.querySelector('[data-testid=viewer]')!.tagName);
        log(s.getState());
        log(s.eventLog.slice(-3).map((e) => e.type));
      });
    },
    code: "button('Snapshot', () => { s.open(1); log(s.shadowRoot!.querySelector('[data-testid=viewer]')!.tagName); log(s.getState()); log(s.eventLog.slice(-3).map((e) => e.type)); });",
  },
);
