import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A03-F02',
  title: 'Channel fields for RGB, HSL and HSV models',
  expected:
    'Switching the model rebuilds the field set with converted values. Committing a channel edit updates the swatch, the hex field and the other channel fields, and logs channelChange.',
  controls: [
    choice('model', 'channelModel', 'rgb', ['rgb', 'hsl', 'hsv']),
    check('fields', 'showChannelFields', true),
    choice('labels', 'channelLabels', 'short', ['short', 'long']),
  ],
  setup(e, v, log) {
    e.panels = ['area', 'inputs'];
    e.showHexField = true;
    e.showChannelFields = Boolean(v.fields);
    e.channelModel = v.model as typeof e.channelModel;
    e.channelLabels = v.labels as typeof e.channelLabels;
    e.addEventListener('channelChange', (event) =>
      log(`channelChange ${JSON.stringify((event as CustomEvent).detail)}`),
    );
    e.defaultValue = { h: 220, s: 75, v: 80 };
  },
});
