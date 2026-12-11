import { auditBuiltInSchemes } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A13-F22',
  'Non-text contrast and colour-independent states',
  'Border, chevron and checkmark are audited against the 3:1 minimum.',
  {
    attributes: [['label', 'Non-text contrast and colour-independent states']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      Object.entries(auditBuiltInSchemes())
        .map(
          ([k, v]) =>
            `${k}: ${v.filter((c) => c.pass).length}/${v.length} pass`,
        )
        .join(', '),
  },
);
