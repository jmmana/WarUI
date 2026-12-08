import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A07-F01',
  'Role and accessible name',
  'Each thumb is a slider with its own name, value text and description.',
  {
    attributes: [
      ['label', 'Price'],
      ['value', '20,80'],
      ['currency', 'USD'],
      ['aria-description', 'Filters the product list.'],
    ],
    setup: ({ s, log, button }) => {
      button('Read names', () => {
        for (const thumb of s.shadowRoot!.querySelectorAll('[role=slider]'))
          log(
            `${thumb.getAttribute('aria-label')}: ${thumb.getAttribute('aria-valuetext')}`,
          );
        log(s.shadowRoot!.querySelector('#description')!.textContent!.trim());
      });
    },
    code: "button('Read names', () => { for (const thumb of s.shadowRoot!.querySelectorAll('[role=slider]')) log(`${thumb.getAttribute('aria-label')}: ${thumb.getAttribute('aria-valuetext')}`); log(s.shadowRoot!.querySelector('#description')!.textContent!.trim()); });",
  },
);
