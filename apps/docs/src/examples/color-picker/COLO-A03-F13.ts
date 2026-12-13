import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A03-F13',
  title: 'Smart paste into a single channel field',
  expected:
    'Pasting a number into a channel field changes only that channel. Pasting a whole color applies it to the picker with one valueChange and a paste event with target channel. A paste over part of the text behaves normally.',
  controls: [check('smart', 'smartChannelPaste', true)],
  setup(e, v, log) {
    e.panels = ['area', 'inputs'];
    e.showChannelFields = true;
    e.smartChannelPaste = Boolean(v.smart);
    for (const name of ['paste', 'valueChange', 'invalidInput'])
      e.addEventListener(name, (event) =>
        log(`${name} ${JSON.stringify((event as CustomEvent).detail ?? '')}`),
      );
    e.defaultValue = { h: 220, s: 75, v: 80 };
  },
});
