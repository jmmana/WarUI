import { getApiMetadata, searchApi } from '@warlockcode/warui';
import {
  colorpickerExample,
  textControl,
} from '../../lib/color-picker-example.js';

export default colorpickerExample({
  id: 'COLO-A14-F03',
  title: 'Searchable API reference generated from the component',
  expected:
    'The table is built from component metadata, so every property is present; search ignores case.',
  controls: [textControl('q', 'search', 'alpha')],
  setup(e, v, log) {
    const api = getApiMetadata(e);
    log(`${api.length} entries`);
    for (const row of searchApi(api, String(v.q)).slice(0, 8))
      log(`${row.name} (${row.stability}, since ${row.since})`);
  },
});
