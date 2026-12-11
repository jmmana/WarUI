import { selectDemo, cities } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A10-F16',
  'Scroll behaviour policy',
  'Scroll the page with the list open: it closes instead of following.',
  {
    options: cities,
    attributes: [['scroll-behavior', 'close']],
    events: ['war-close'],
  },
);
