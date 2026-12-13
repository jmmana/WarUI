import {
  colorpickerExample,
  numberControl,
} from '../../lib/color-picker-example.js';

export default colorpickerExample({
  id: 'COLO-A03-F05',
  title: 'Keyboard increment with Shift and Alt modifiers',
  expected:
    'Focus a channel field. Arrow keys change it by the step, Shift multiplies the step, Alt applies the fine multiplier and PageUp or PageDown use the page step. Each key press logs one channelChange event.',
  controls: [
    numberControl('shift', 'shiftStepMultiplier', 10, 1, 100),
    numberControl('alt', 'altStepMultiplier', 0.1, 0.01, 1),
    numberControl('page', 'pageStep', 10, 1, 100),
  ],
  setup(e, v, log) {
    e.panels = ['area', 'inputs'];
    e.showChannelFields = true;
    e.shiftStepMultiplier = Number(v.shift);
    e.altStepMultiplier = Number(v.alt);
    e.pageStep = Number(v.page);
    e.addEventListener('channelChange', (event) =>
      log(`channelChange ${JSON.stringify((event as CustomEvent).detail)}`),
    );
    e.defaultValue = { h: 220, s: 75, v: 80 };
  },
});
