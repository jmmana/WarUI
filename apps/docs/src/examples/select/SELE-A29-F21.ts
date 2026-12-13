import { selectInitialValuePolicy } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A29-F21',
  'Form Submission Integrity',
  'The submitted value is always one of the known values.',
  {
    attributes: [['label', 'Form Submission Integrity']],
    options: ['One', 'Two', 'Three'],
    state: () => `String(selectInitialValuePolicy('forged', ['a'], 'clear'))`,
  },
);
