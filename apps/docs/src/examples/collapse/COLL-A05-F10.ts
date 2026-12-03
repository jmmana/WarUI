import { collapseExample } from '../../lib/collapse-example.js';

export default collapseExample(
  'COLL-A05-F10',
  'Reduced motion',
  'Animations stop and states stay clear.',
  {
    name: 'motion',
    label: 'Preference',
    type: 'select',
    default: 'auto',
    options: [
      { value: 'auto', label: 'Follow the system' },
      { value: 'reduce', label: 'Reduce' },
      { value: 'full', label: 'Full motion' },
    ],
  },
  { duration: '600' },
  (panel, value, target) => {
    panel.motion = value as 'auto' | 'reduce' | 'full';
  },
);
