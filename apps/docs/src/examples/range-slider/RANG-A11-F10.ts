import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A11-F10',
  'Test hooks and stable selectors',
  'data-testid, getState and eventLog give stable hooks.',
  {
    attributes: [
      ['label', 'Hooks'],
      ['value', '20,80'],
      ['data-testid', 'price'],
    ],
    setup: ({ s, log, button }) => {
      button('Snapshot', () => {
        log(
          s
            .shadowRoot!.querySelector('[data-testid=price-thumb-0]')!
            .getAttribute('data-testid'),
        );
        log(s.getState().raw);
        log(s.eventLog.slice(-3).map((e) => e.type));
      });
      button('Change', () => s.setRange(30, 70));
    },
    code: "button('Snapshot', () => { log(s.shadowRoot!.querySelector('[data-testid=price-thumb-0]')!.getAttribute('data-testid')); log(s.getState().raw); log(s.eventLog.slice(-3).map((e) => e.type)); });\nbutton('Change', () => s.setRange(30, 70));",
  },
);
