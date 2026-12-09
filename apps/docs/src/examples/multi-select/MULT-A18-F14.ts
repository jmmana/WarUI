import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A18-F14',
  'RTL layout mirroring',
  'In a right-to-left page chips, input and popup are mirrored.',
  [['dir', 'rtl']],
  { options: ['مصر', 'السعودية', 'المغرب', 'الأردن', 'عُمان'] },
);
