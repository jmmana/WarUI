import { selectMigrationMaps } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A28-F16',
  'Migration notes from popular select libraries',
  'A mapping table from react-select and downshift props.',
  {
    attributes: [['label', 'Migration notes from popular select libraries']],
    options: ['One', 'Two', 'Three'],
    state: () => JSON.stringify(selectMigrationMaps),
  },
);
