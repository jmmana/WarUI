import { warSearchBoxExample } from '../../lib/search-box-example.js';

export default warSearchBoxExample(
  'SEAR-A11-F11',
  'Deterministic output and fake time',
  'Time is injectable: debounce uses plain timers that fake clocks can drive.',
  [
    ['label', 'Search'],
    ['debounce', '500'],
  ],
);
