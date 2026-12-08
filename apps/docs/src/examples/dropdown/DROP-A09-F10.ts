import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A09-F10',
  'Plural and gender-aware messages',
  'The footer changes form with the count.',
  {
    attributes: [['multiple', true]],
    setup: ({ drop, el }) => {
      drop.items = ['Apple', 'Banana', 'Cherry', 'Damson', 'Elderberry'].map(
        (label) => ({ id: label.toLowerCase(), label }),
      );
      const status = el('small', 'Nothing chosen', { slot: 'footer' });
      drop.append(status);
      drop.addEventListener('war-change', () => {
        status.textContent = drop.format.plural(drop.values.length, {
          one: '# fruit chosen',
          other: '# fruits chosen',
        });
      });
    },
    code: "drop.items = ['Apple', 'Banana', 'Cherry', 'Damson', 'Elderberry'].map((label) => ({ id: label.toLowerCase(), label }));\nconst status = el('small', 'Nothing chosen', { slot: 'footer' });\ndrop.append(status);\ndrop.addEventListener('war-change', () => {\n  status.textContent = drop.format.plural(drop.values.length, { one: '# fruit chosen', other: '# fruits chosen' });\n});",
  },
);
