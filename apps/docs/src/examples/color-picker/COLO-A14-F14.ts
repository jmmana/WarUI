import { mapLegacyOptions } from '@warlockcode/warui';
import { colorpickerExample } from '../../lib/color-picker-example.js';
import { choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A14-F14',
  title: 'Migration mapper for legacy pickers',
  expected:
    'Legacy options map to new ones; anything without an equivalent is listed with a reason.',
  controls: [
    choice('from', 'migrate from', 'native-input', [
      'native-input',
      'callback-picker',
    ]),
  ],
  setup(e, v, log) {
    const r = mapLegacyOptions(v.from as 'native-input', {
      value: '#336699',
      color: '#336699',
      disableAlpha: true,
      step: 2,
    });
    log(JSON.stringify(r.props));
    for (const u of r.unmapped) log(`unmapped ${u.option}: ${u.reason}`);
  },
});
