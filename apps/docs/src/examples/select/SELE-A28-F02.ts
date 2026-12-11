import { selectGenerateSource } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A28-F02',
  'Viewable source synced to controls',
  'Source is generated from the current props.',
  {
    attributes: [['label', 'Viewable source synced to controls']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      selectGenerateSource({ multiple: true, label: 'City' }, [
        'Madrid',
        'Lima',
      ]),
  },
);
