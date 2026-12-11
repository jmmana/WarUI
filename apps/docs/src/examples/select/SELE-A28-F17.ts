import { selectConvertConfig } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A28-F17',
  'Interactive config converter',
  'Foreign config in, WarSelect props out, with warnings.',
  {
    attributes: [['label', 'Interactive config converter']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      JSON.stringify(
        selectConvertConfig('react-select', {
          isMulti: true,
          isClearable: true,
          menuPortalTarget: 1,
        }),
      ),
  },
);
