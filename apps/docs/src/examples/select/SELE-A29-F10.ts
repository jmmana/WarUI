import { safeSelectUrl } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A29-F10',
  'URL Scheme Validation for Icons and Option Links',
  'javascript:, data: and vbscript: URLs are rejected.',
  {
    attributes: [['label', 'URL Scheme Validation for Icons and Option Links']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      `String(safeSelectUrl('javascript:alert(1)')) + ' / ' + String(safeSelectUrl('https://example.com'))`,
  },
);
