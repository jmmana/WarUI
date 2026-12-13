import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A13-F12',
  title: 'Native form participation (form-associated element)',
  expected:
    'FormData carries the value under name, required exposes valueMissing and reset restores the default.',
  controls: [
    check('required', 'required'),
    check('fieldset', 'wrap in disabled fieldset'),
  ],
  setup(e, v, log, button) {
    const form = e.ownerDocument.createElement('form');
    e.setAttribute('name', 'brand');
    e.required = Boolean(v.required);
    e.replaceWith(form);
    form.append(e);
    form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      log(JSON.stringify([...new FormData(form).entries()]));
    });
    button('Submit', () => form.requestSubmit());
    button('Reset', () => form.reset());
    button('checkValidity()', () => log(String(e.checkValidity())));
  },
});
