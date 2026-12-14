import {
  PLAYGROUND_DEFAULTS,
  generateSnippet,
  playgroundOptions,
} from '@warlockcode/warui';
import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A14-F01',
  title: 'Interactive playground with live code',
  expected:
    'Each control changes one option; the snippet omits defaults and matches the rendered picker.',
  controls: [
    check('alpha', 'alpha'),
    choice('format', 'format', 'hex', ['hex', 'rgb', 'hsl']),
    choice('size', 'size', 'comfortable', [
      'compact',
      'comfortable',
      'expanded',
    ]),
  ],
  setup(e, v, log) {
    const state = {
      ...PLAYGROUND_DEFAULTS,
      alpha: Boolean(v.alpha),
      format: String(v.format),
      size: String(v.size),
    } as typeof PLAYGROUND_DEFAULTS;
    Object.assign(e, playgroundOptions(state));
    log(generateSnippet(state, 'vanilla'));
  },
});
