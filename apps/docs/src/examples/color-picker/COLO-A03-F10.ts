import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A03-F10',
  title: 'Inline validation messages',
  expected:
    'An invalid entry shows a message linked to the field through aria-describedby. A custom validate function can reject any parsed color with its own message, and the message clears once the field is valid again.',
  controls: [
    check('show', 'showValidation', true),
    check('rule', 'validate: reject blue above 200'),
    check('custom', 'custom messages'),
  ],
  setup(e, v, log, button) {
    e.panels = ['area', 'inputs'];
    e.showChannelFields = true;
    e.showHexField = true;
    e.showValidation = Boolean(v.show);
    e.validationMessages = v.custom
      ? { 'not-a-number': 'Numbers only, please.' }
      : undefined;
    e.validate = v.rule
      ? (color) =>
          color.h > 200 && color.h < 260 && color.s > 50
            ? 'Blue hues are not allowed here.'
            : undefined
      : undefined;
    for (const name of ['channelChange', 'invalidInput', 'clamp', 'hexCommit'])
      e.addEventListener(name, (event) =>
        log(`${name} ${JSON.stringify((event as CustomEvent).detail)}`),
      );
    e.defaultValue = { h: 220, s: 75, v: 80 };
  },
});
