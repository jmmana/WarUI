import { selectLabelNode } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A29-F09',
  'Node-Based Templates Without HTML Strings',
  'Option content is built from DOM nodes, never parsed HTML.',
  {
    attributes: [['label', 'Node-Based Templates Without HTML Strings']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      `selectLabelNode('<img src=x onerror=alert(1)>').nodeType === 3 ? 'text node' : 'other'`,
  },
);
