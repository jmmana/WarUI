import {
  colorpickerExample,
  numberControl,
} from '../../lib/color-picker-example.js';
import { check } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A03-F04',
  title: 'Stepper buttons with press-and-hold repeat',
  expected:
    'A single click changes the channel by one step. Holding a stepper waits for the delay and then repeats at the interval. Releasing or leaving the button stops the repeat, and the value stops at the channel limit.',
  controls: [
    check('steppers', 'showSteppers', true),
    numberControl('step', 'step', 1, 1, 20),
    numberControl('delay', 'stepRepeatDelay', 400, 0, 2000),
    numberControl('interval', 'stepRepeatInterval', 60, 10, 500),
  ],
  setup(e, v, log) {
    e.panels = ['area', 'inputs'];
    e.showChannelFields = true;
    e.showSteppers = Boolean(v.steppers);
    e.step = Number(v.step);
    e.stepRepeatDelay = Number(v.delay);
    e.stepRepeatInterval = Number(v.interval);
    e.addEventListener('channelChange', (event) =>
      log(`channelChange ${JSON.stringify((event as CustomEvent).detail)}`),
    );
    e.defaultValue = { h: 220, s: 75, v: 80 };
  },
});
