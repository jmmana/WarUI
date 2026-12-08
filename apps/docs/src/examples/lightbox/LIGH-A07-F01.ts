import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A07-F01',
  'Role and accessible name',
  'The viewer is a dialog with a name and description.',
  {
    attributes: [
      ['mode', 'dock'],
      ['aria-label', 'Holiday photos'],
    ],
    setup: ({ s, log, button }) => {
      button('Read name and description', () => {
        const dialog = s.shadowRoot!.querySelector('dialog')!;
        s.open();
        log(`dialog: ${dialog.getAttribute('aria-label')}`);
        log(
          s
            .shadowRoot!.querySelector('#description')!
            .textContent!.replace(/\s+/g, ' ')
            .trim(),
        );
      });
    },
    code: "button('Read name and description', () => { const dialog = s.shadowRoot!.querySelector('dialog')!; s.open(); log(`dialog: ${dialog.getAttribute('aria-label')}`); log(s.shadowRoot!.querySelector('#description')!.textContent!.replace(/\\s+/g, ' ').trim()); });",
  },
);
