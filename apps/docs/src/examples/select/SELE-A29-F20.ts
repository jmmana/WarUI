import { toNativeSelect } from '@warlockcode/warui';
import { check, selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A29-F20',
  'Progressive Enhancement from Native Select',
  'A native select built from the options keeps names, groups and values.',
  {
    attributes: [['label', 'Progressive Enhancement from Native Select']],
    options: ['One', 'Two', 'Three'],
    setup: (element, target) => {
      const native = toNativeSelect(
        [
          { label: 'France', value: 'fr', group: 'EU' },
          { label: 'Peru', value: 'pe', group: 'LATAM' },
        ],
        ['pe'],
        false,
      );
      check(
        target,
        'the native select keeps the selected value',
        native.value === 'pe',
        `value ${native.value}`,
      );
      check(
        target,
        'groups become optgroups',
        native.querySelectorAll('optgroup').length === 2,
      );
      check(target, 'all options are present', native.options.length === 2);
    },
  },
);
