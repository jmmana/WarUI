import {
  colorpickerExample,
  numberControl,
} from '../../lib/color-picker-example.js';
import { choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A03-F17',
  title: 'Precision, rounding and round-trip stability',
  expected:
    'The fields show the value rounded to displayPrecision digits while the stored color keeps full input precision. Switching the model never changes the color, and typing 33.333 stores 33.333 even when 33.3 is shown.',
  controls: [
    numberControl('digits', 'displayPrecision', 1, 0, 6),
    choice('model', 'channelModel', 'hsv', ['rgb', 'hsl', 'hsv']),
  ],
  setup(e, v, log) {
    e.panels = ['area', 'inputs'];
    e.showChannelFields = true;
    e.displayPrecision = Number(v.digits);
    e.channelModel = v.model as typeof e.channelModel;
    e.addEventListener('channelChange', () =>
      log(`stored ${JSON.stringify(e.getColor())}`),
    );
    e.defaultValue = { h: 211.123456, s: 76.54321, v: 55.5 };
  },
});
