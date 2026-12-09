import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A07-F01',
  'Role and accessible name',
  'The list has a role, an accessible name and a description.',
  {
    attributes: [
      ['label', 'Fruit'],
      ['hint', 'Pick your favourite.'],
      ['aria-description', 'Used for the weekly box.'],
    ],
    setup: ({ s, log, button }) => {
      button('Read name and description', () => {
        const list = s.shadowRoot!.querySelector('[role=listbox]')!;
        log(
          `${list.getAttribute('role')}: ${s.shadowRoot!.querySelector('#label')!.textContent!.trim()}`,
        );
        log(
          s
            .shadowRoot!.querySelector('#description')!
            .textContent!.replace(/\s+/g, ' ')
            .trim(),
        );
      });
    },
    code: "button('Read name and description', () => { const list = s.shadowRoot!.querySelector('[role=listbox]')!; log(`${list.getAttribute('role')}: ${s.shadowRoot!.querySelector('#label')!.textContent!.trim()}`); log(s.shadowRoot!.querySelector('#description')!.textContent!.replace(/\\s+/g, ' ').trim()); });",
  },
);
