import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A09-F21',
  'Pseudo-localization and missing-translation diagnostics',
  'Pseudo-localization stretches the built-in texts; missing translations are reported as warnings.',
  [
    ['pseudo', true],
    ['dev-warnings', true],
    ['multiple', true],
    ['select-all', true],
  ],
  {
    setup: (box) => {
      box.values = ['Japan'];
      const note = box.ownerDocument.createElement('pre');
      box.addEventListener('war-warning', (e) => {
        note.textContent = (
          e as CustomEvent<{ message: string }>
        ).detail.message;
      });
      queueMicrotask(() => box.after(note));
    },
    actions: [
      [
        'French catalog',
        (box) => {
          box.pseudo = false;
          box.catalog = { fr: { clear: 'Effacer' } };
          box.locale = 'fr';
        },
      ],
    ],
  },
);
