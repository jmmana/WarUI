import { selectConfigAttributes } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A28-F01',
  'Basic live example with config panel',
  'Controls map to attributes of the element.',
  {
    attributes: [['label', 'Basic live example with config panel']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      JSON.stringify(
        selectConfigAttributes(
          [
            { name: 'multiple', type: 'boolean', default: false },
            { name: 'label', type: 'string', default: '' },
          ],
          { multiple: true, label: 'City' },
        ),
      ),
  },
);
