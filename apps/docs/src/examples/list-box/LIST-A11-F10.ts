import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A11-F10',
  'Test hooks and stable selectors',
  'data-testid, getState and eventLog give stable hooks.',
  {
    attributes: [
      ['label', 'Hooks'],
      ['data-testid', 'fruit'],
    ],
    setup: ({ s, log, button }) => {
      button('Snapshot', () => {
        log(
          s
            .shadowRoot!.querySelector('[data-testid=fruit-apple]')!
            .getAttribute('data-testid'),
        );
        log(s.getState().value);
        log(s.eventLog.slice(-3).map((e) => e.type));
      });
      button('Select', () => s.select('apple'));
    },
    code: "button('Snapshot', () => { log(s.shadowRoot!.querySelector('[data-testid=fruit-apple]')!.getAttribute('data-testid')); log(s.getState().value); log(s.eventLog.slice(-3).map((e) => e.type)); });\nbutton('Select', () => s.select('apple'));",
  },
);
