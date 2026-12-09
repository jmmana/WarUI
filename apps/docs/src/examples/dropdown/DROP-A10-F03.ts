import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A10-F03',
  'Angular integration',
  '[(value)] and ngModel style binding: a form control follows the dropdown and the dropdown follows the control.',
  {
    attributes: [
      ['selectable', ''],
      ['name', 'fruit'],
      ['placeholder', 'Angular'],
    ],
    setup: ({ drop, stage, el, button, log }) => {
      const form = el('form');
      const out = el('output', 'form.value = ""');
      form.append(out);
      stage.append(form);
      const report = () => {
        out.textContent = `form.value = ${JSON.stringify(drop.value)}, dirty = ${drop.dirty}`;
      };
      drop.addEventListener('war-change', report);
      button('control.setValue("open")', () => {
        drop.value = 'open';
        void drop.updateComplete.then(report);
      });
      button('control.reset()', () => {
        drop.reset();
        void drop.updateComplete.then(report);
      });
      report();
    },
    code: "drop.addEventListener('war-change', (e) => control.setValue(e.detail.value)); // ngModelChange\ncontrol.valueChanges.subscribe((value) => (drop.value = value));",
  },
);
