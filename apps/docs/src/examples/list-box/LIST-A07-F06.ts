import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A07-F06',
  'Item-level semantics',
  'Each option exposes role, name, selected state and position.',
  {
    attributes: [
      ['label', 'Semantics'],
      ['value', 'cherry'],
    ],
    setup: ({ s, log, button }) => {
      button('Inspect', () => {
        for (const o of s.shadowRoot!.querySelectorAll('[role=option]'))
          log(
            `${o.textContent!.replace(/\s+/g, ' ').trim()} ${o.getAttribute('aria-posinset')}/${o.getAttribute('aria-setsize')} selected=${o.getAttribute('aria-selected')}`,
          );
      });
    },
    code: "button('Inspect', () => { for (const o of s.shadowRoot!.querySelectorAll('[role=option]')) log(`${o.textContent!.replace(/\\s+/g, ' ').trim()} ${o.getAttribute('aria-posinset')}/${o.getAttribute('aria-setsize')} selected=${o.getAttribute('aria-selected')}`); });",
  },
);
