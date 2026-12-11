import { AllExceptSelection } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A22-F23',
  'Server-side select-all with remote total',
  'Select all records an all-except set instead of loading every option.',
  {
    attributes: [['label', 'Server-side select-all with remote total']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      (() => {
        const s = new AllExceptSelection();
        s.selectAll();
        s.toggle(7);
        return `selected ${s.count(12000)} of 12000, except ${JSON.stringify(s.toQuery().ids)}`;
      })(),
  },
);
