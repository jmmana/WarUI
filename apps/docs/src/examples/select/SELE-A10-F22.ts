import { selectDemo, cities } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A10-F22',
  'Programmatic positioning and placement events',
  'updatePosition() re-places the list; war-placement-change reports flips.',
  {
    options: cities,
    attributes: [['placement', 'top-start']],
    actions: {
      'Update position': (el) =>
        (el as { updatePosition?: () => void }).updatePosition?.(),
    },
    events: ['war-placement-change'],
  },
);
