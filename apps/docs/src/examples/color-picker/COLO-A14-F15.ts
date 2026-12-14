import { mapLegacyOptions } from '@warlockcode/warui';
import {
  colorpickerExample,
  textControl,
} from '../../lib/color-picker-example.js';

export default colorpickerExample({
  id: 'COLO-A14-F15',
  title: 'Compatibility adapter for legacy props',
  expected: 'Legacy property names map to current ones and each warns once.',
  controls: [textControl('color', 'color', '#336699')],
  setup(e, v, log) {
    const r = mapLegacyOptions('callback-picker', {
      color: String(v.color),
      disableAlpha: true,
    });
    Object.assign(e, r.props);
    log(JSON.stringify(r.props));
  },
});
