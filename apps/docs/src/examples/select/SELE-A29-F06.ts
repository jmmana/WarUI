import { selectPlainCopy } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A29-F06',
  'Safe ARIA Attributes and Live-Region Announcements',
  'Announcements are plain text built from labels, never markup.',
  {
    attributes: [
      ['label', 'Safe ARIA Attributes and Live-Region Announcements'],
    ],
    options: ['One', 'Two', 'Three'],
    state: () => `selectPlainCopy(['<b>Medellín</b> selected'])`,
  },
);
