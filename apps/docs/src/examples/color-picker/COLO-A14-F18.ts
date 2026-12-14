import { DOCS_VERSIONS, isSupported, versionedPath } from '@warlockcode/warui';
import {
  colorpickerExample,
  textControl,
} from '../../lib/color-picker-example.js';

export default colorpickerExample({
  id: 'COLO-A14-F18',
  title: 'Versioned documentation paths',
  expected: 'Versions have scoped deep links and an end-of-life date.',
  controls: [textControl('ver', 'version', '0.2.0')],
  setup(e, v, log) {
    log(versionedPath(String(v.ver), '/color-picker'));
    log(`supported: ${String(isSupported(String(v.ver), new Date()))}`);
    log(DOCS_VERSIONS.map((d) => d.version).join(', '));
  },
});
