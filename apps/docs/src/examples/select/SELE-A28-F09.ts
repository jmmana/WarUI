import { selectModeSwitchWarning } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A28-F09',
  'Controlled vs uncontrolled modes',
  'A switch between modes is detected.',
  {
    attributes: [['label', 'Controlled vs uncontrolled modes']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      JSON.stringify([
        selectModeSwitchWarning(undefined, 'a'),
        selectModeSwitchWarning('a', undefined),
        selectModeSwitchWarning('a', 'b') ?? 'none',
      ]),
  },
);
