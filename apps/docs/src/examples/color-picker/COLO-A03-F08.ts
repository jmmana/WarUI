import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A03-F08',
  title: 'Clamping limited channels and wrapping hue',
  expected:
    'Typing 400 into saturation clamps to 100 and logs a clamp event with the original and the clamped value. Hue 360 shows as 0 and negative hues wrap. In reject mode an out-of-range value is reported as invalid instead.',
  controls: [
    choice('range', 'outOfRange', 'clamp', ['clamp', 'reject']),
    check('wrap', 'hueWrap', true),
  ],
  setup(e, v, log, button) {
    e.panels = ['area', 'inputs'];
    e.showChannelFields = true;
    e.showHexField = true;
    e.channelModel = 'hsv';
    e.outOfRange = v.range as typeof e.outOfRange;
    e.hueWrap = Boolean(v.wrap);
    for (const name of ['channelChange', 'invalidInput', 'clamp', 'hexCommit'])
      e.addEventListener(name, (event) =>
        log(`${name} ${JSON.stringify((event as CustomEvent).detail)}`),
      );
    e.defaultValue = { h: 220, s: 75, v: 80 };
  },
});
