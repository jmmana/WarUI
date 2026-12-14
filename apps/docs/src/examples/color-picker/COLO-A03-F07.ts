import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A03-F07',
  title: 'Percentage versus absolute channel units',
  expected:
    'Switching the unit leaves the stored color unchanged. With suffixes allowed, 50% or 0.5turn are read correctly, a unit that does not fit the field is reported as invalid, and the step range follows the unit.',
  controls: [
    choice('units', 'channelUnits', 'number', ['number', 'percent']),
    choice('hue', 'hueUnit', 'deg', ['deg', 'rad', 'grad', 'turn']),
    check('suffix', 'allowUnitSuffix', true),
  ],
  setup(e, v, log) {
    e.panels = ['area', 'inputs'];
    e.showChannelFields = true;
    e.channelUnits = v.units as typeof e.channelUnits;
    e.hueUnit = v.hue as typeof e.hueUnit;
    e.allowUnitSuffix = Boolean(v.suffix);
    e.channelModel = 'hsv';
    for (const name of ['channelChange', 'invalidInput', 'clamp', 'unitChange'])
      e.addEventListener(name, (event) =>
        log(`${name} ${JSON.stringify((event as CustomEvent).detail)}`),
      );
    e.defaultValue = { h: 220, s: 75, v: 80 };
  },
});
