import { selectDemo, many } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A14-F14',
  'Memoized option rows',
  'Only rows whose data or state changed render again.',
  {
    options: many,
    attributes: [
      ['memoize-options', true],
      ['virtual', true],
    ],
    events: ['war-option-render'],
  },
);
