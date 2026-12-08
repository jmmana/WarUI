import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A07-F06',
  'Item-level semantics',
  'Each thumb exposes role, name, value and its position in the set.',
  {
    attributes: [
      ['label', 'Levels'],
      ['value', '[20,50,80]'],
    ],
    setup: ({ s, log, button }) => {
      button('Inspect', () => {
        for (const t of s.shadowRoot!.querySelectorAll('[role=slider]'))
          log(
            `${t.getAttribute('aria-label')} = ${t.getAttribute('aria-valuenow')} (${t.getAttribute('aria-posinset')}/${t.getAttribute('aria-setsize')})`,
          );
      });
    },
    code: "button('Inspect', () => { for (const t of s.shadowRoot!.querySelectorAll('[role=slider]')) log(`${t.getAttribute('aria-label')} = ${t.getAttribute('aria-valuenow')} (${t.getAttribute('aria-posinset')}/${t.getAttribute('aria-setsize')})`); });",
  },
);
