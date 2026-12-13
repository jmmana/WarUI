import { selectTestConfig } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A27-F10',
  'Test mode: animations off and synchronous settling',
  'One flag turns motion off.',
  {
    attributes: [
      ['label', 'Test mode: animations off and synchronous settling'],
    ],
    options: ['One', 'Two', 'Three'],
    state: () =>
      JSON.stringify([selectTestConfig(true), selectTestConfig(false)]),
  },
);
