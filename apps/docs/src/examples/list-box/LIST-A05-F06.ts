import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A05-F06',
  'Labels, hints and descriptions',
  'Label, hint and error are shown and linked to the list.',
  {
    attributes: [
      ['label', 'Delivery day'],
      ['hint', 'Orders before noon ship the same day.'],
    ],
    setup: ({ s, log, button }) => {
      button('Show error', () => {
        s.error = 'Pick a working day.';
      });
      button('Clear error', () => {
        s.error = '';
      });
      button('Read description', () =>
        log(s.shadowRoot!.querySelector('#description')!.textContent!.trim()),
      );
    },
    code: "button('Show error', () => { s.error = 'Pick a working day.'; });\nbutton('Clear error', () => { s.error = ''; });\nbutton('Read description', () => log(s.shadowRoot!.querySelector('#description')!.textContent!.trim()));",
  },
);
