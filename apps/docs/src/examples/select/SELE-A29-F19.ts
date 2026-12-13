import { safeSelectTemplate } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A29-F19',
  'Template Error Isolation and Fallback',
  'A throwing template shows plain text instead of breaking the list.',
  {
    attributes: [['label', 'Template Error Isolation and Fallback']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      `safeSelectTemplate(() => { throw new Error('x'); }, () => 'fallback text')(1)`,
  },
);
