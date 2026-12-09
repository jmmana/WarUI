import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A09-F09',
  'Locale switching at run time',
  'The selection stays while language and direction change.',
  {
    attributes: [
      ['selectable', true],
      ['placeholder', 'Choose fruit'],
    ],
    setup: ({ drop, button }) => {
      drop.items = ['Apple', 'Banana', 'Cherry', 'Damson', 'Elderberry'].map(
        (label) => ({ id: label.toLowerCase(), label }),
      );
      drop.value = 'apple';
      for (const [lang, dir] of [
        ['en', 'ltr'],
        ['es', 'ltr'],
        ['ar', 'rtl'],
      ] as const)
        button(lang, () => {
          drop.lang = lang;
          drop.setAttribute('dir', dir);
          void drop.show();
        });
    },
    code: "drop.items = ['Apple', 'Banana', 'Cherry', 'Damson', 'Elderberry'].map((label) => ({ id: label.toLowerCase(), label }));\ndrop.value = 'apple';\nfor (const [lang, dir] of [['en', 'ltr'], ['es', 'ltr'], ['ar', 'rtl']] as const)\n  button(lang, () => { drop.lang = lang; drop.setAttribute('dir', dir); void drop.show(); });",
  },
);
