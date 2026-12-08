import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A02-F10',
  'Active and selected distinction',
  'The active option has an outline, the selected one a background; they move independently.',
  {
    attributes: [
      ['label', 'Active and selected'],
      ['value', 'apple'],
    ],
    setup: ({ s, log, button }) => {
      button('activeIndex = 2', () => {
        s.activeIndex = 2;
        s.focus();
      });
      button('Read both', () =>
        log({
          activeIndex: s.activeIndex,
          selected: s.value,
          activedescendant:
            s
              .shadowRoot!.querySelector('.list')!
              .getAttribute('aria-activedescendant') !== null,
        }),
      );
    },
    code: "button('activeIndex = 2', () => { s.activeIndex = 2; s.focus(); });\nbutton('Read both', () => log({ activeIndex: s.activeIndex, selected: s.value, activedescendant: s.shadowRoot!.querySelector('.list')!.getAttribute('aria-activedescendant') !== null }));",
  },
);
