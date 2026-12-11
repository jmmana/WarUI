import { selectModeSwitchWarning } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A01-F04',
  'Controlled/uncontrolled mode switch detection',
  'Warns when value moves between undefined and defined.',
  {
    attributes: [['label', 'Controlled/uncontrolled mode switch detection']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      JSON.stringify([
        selectModeSwitchWarning(undefined, 'a'),
        selectModeSwitchWarning('a', undefined),
        selectModeSwitchWarning('a', 'b') ?? 'none',
      ]),
  },
);
