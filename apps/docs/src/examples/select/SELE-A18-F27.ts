import { pseudoLocalizeSelect } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A18-F27',
  'Pseudo-localization stress mode',
  'Strings become accented, longer and bracketed.',
  {
    attributes: [['label', 'Pseudo-localization stress mode']],
    options: ['One', 'Two', 'Three'],
    state: () => `${pseudoLocalizeSelect('Clear selection')}`,
  },
);
