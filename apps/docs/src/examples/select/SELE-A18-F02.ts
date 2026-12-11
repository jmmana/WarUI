import {
  registerSelectLocale,
  loadSelectLocale,
  translateSelect,
} from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A18-F02',
  'Locale prop and lazily loaded locale packs',
  'Register a pack or a loader; it loads on first use.',
  {
    attributes: [['label', 'Locale prop and lazily loaded locale packs']],
    options: ['One', 'Two', 'Three'],
    state: () => `fr: ${translateSelect('fr', 'clear', { clear: 'Clear' })}`,
  },
);
