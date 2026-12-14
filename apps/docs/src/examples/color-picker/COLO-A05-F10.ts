import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A05-F10',
  title: 'Opt-in APCA contrast (Lc) readout',
  expected:
    'With apca on, the Lc value is shown next to the WCAG ratio. The sign shows polarity, or absolute mode drops it.',
  controls: [
    check('apca', 'apca', true),
    choice('polarity', 'apcaPolarityDisplay', 'signed', ['signed', 'absolute']),
  ],
  setup(e, v, log, button) {
    e.panels = ['area', 'insights'];
    e.defaultValue = { h: 215, s: 70, v: 60 };
    e.showContrast = true;
    e.apca = Boolean(v.apca);
    e.apcaPolarityDisplay = v.polarity as typeof e.apcaPolarityDisplay;
  },
});
