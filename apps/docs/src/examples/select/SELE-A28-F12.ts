import { selectMissingName } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A28-F12',
  'Dev warning: missing accessible name',
  'Warns when no label or aria name is set.',
  {
    attributes: [['label', 'Dev warning: missing accessible name']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      JSON.stringify([
        selectMissingName({}),
        selectMissingName({ ariaLabel: 'City' }) ?? 'ok',
      ]),
  },
);
