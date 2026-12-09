import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A06-F06',
  'Controlled Open State',
  'popupOpen is owned by the application: the field only asks with war-open-request.',
  [],
  {
    setup: (box) => {
      box.popupOpen = false;
      box.addEventListener('war-open-request', (e) => {
        box.popupOpen = (e as CustomEvent<{ open: boolean }>).detail.open;
      });
    },
    actions: [
      [
        'Open from code',
        (box) => {
          box.popupOpen = true;
          return { popupOpen: true };
        },
      ],
      [
        'Close from code',
        (box) => {
          box.popupOpen = false;
          return { popupOpen: false };
        },
      ],
    ],
  },
);
