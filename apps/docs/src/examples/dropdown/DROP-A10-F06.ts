import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A10-F06',
  'Forms library integration',
  'Form libraries drive the dropdown from outside: external updates do not fight user input; dirty, validity and reset follow the form.',
  {
    attributes: [
      ['selectable', ''],
      ['required', ''],
      ['name', 'action'],
      ['placeholder', 'Pick one'],
    ],
    setup: ({ drop, stage, el, button, log }) => {
      const out = el('output');
      stage.append(out);
      const show = () => {
        out.textContent = `valid = ${drop.checkValidity()}, dirty = ${drop.dirty}, value = ${JSON.stringify(drop.value)}`;
      };
      drop.addEventListener('war-change', show);
      button('setValue("rename") from the library', () => {
        drop.value = 'rename';
        void drop.updateComplete.then(show);
      });
      button('form.reset()', () => {
        drop.reset();
        void drop.updateComplete.then(show);
      });
      show();
    },
    code: "form.setFieldValue('action', 'rename'); drop.value = 'rename';\ndrop.checkValidity(); // required\ndrop.reset(); // form reset",
  },
);
