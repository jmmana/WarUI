import { selectVerifyExample } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A28-F26',
  'Verified example badge and docs CI',
  'An example is verified when it renders and its checks pass.',
  {
    attributes: [['label', 'Verified example badge and docs CI']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      JSON.stringify([
        selectVerifyExample(() => '<war-select></war-select>', [() => true]),
        selectVerifyExample(() => '', [() => true]),
      ]),
  },
);
