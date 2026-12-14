import { API_VERSION } from '@warlockcode/warui';
import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A14-F13',
  title: 'Testing helpers stay out of production bundles',
  expected:
    'Only the opt-in entries are loaded; the core element does not reference testing or compat code.',
  controls: [check('verbose', 'verbose')],
  setup(e, v, log) {
    if (v.verbose) log('verbose');
    log(`API ${API_VERSION}`);
    log(`experimental flags: ${JSON.stringify(e.experimental ?? {})}`);
  },
});
