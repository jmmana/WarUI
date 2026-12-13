import { selectDemo, multi, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A13-F21',
  'Touch target sizing and pointer cancellation',
  'Compact density keeps 24px targets; press an option and drag away to cancel.',
  {
    options: plain,
    attributes: [multi, ['density', 'compact'], ['select-on', 'pointerup']],
    actions: {
      Comfortable: (el) => el.setAttribute('density', 'comfortable'),
      Compact: (el) => el.setAttribute('density', 'compact'),
    },
  },
);
