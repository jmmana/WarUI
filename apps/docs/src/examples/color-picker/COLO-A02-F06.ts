import {
  bindReadout,
  colorpickerExample,
} from '../../lib/color-picker-example.js';
import { choice, check } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A02-F06',
  title: 'Named CSS colors',
  expected:
    'Names resolve case-insensitively. Aliases such as gray and grey output one canonical name. The keyword for the current text color is rejected unless enabled and a resolver is given.',
  controls: [
    check('preferNamedOutput', 'preferNamedOutput'),
    check('allowCurrentColor', 'allowCurrentColor'),
    choice('namedColorMatch', 'namedColorMatch', 'exact', ['exact', 'off']),
    {
      name: 'text',
      label: 'Color name',
      type: 'text',
      default: 'RebeccaPurple',
    },
  ],
  setup(e, v, log) {
    e.inputFormat = 'name';
    e.preferNamedOutput = Boolean(v.preferNamedOutput);
    e.allowCurrentColor = Boolean(v.allowCurrentColor);
    e.currentColorResolver = () => '#3a7bd5';
    e.namedColorMatch = v.namedColorMatch as typeof e.namedColorMatch;
    e.value = String(v.text).trim();
    bindReadout(e, log);
  },
});
