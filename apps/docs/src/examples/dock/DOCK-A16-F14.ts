import { warDockExample } from '../../lib/dock-example.js';

export default warDockExample(
  'DOCK-A16-F14',
  'Animation duration token',
  '--war-dock-motion sets the duration of the transitions; reduced motion turns them off.',
  {
    setup: ({ s, button }) => {
      button('Slow', () => s.style.setProperty('--war-dock-motion', '600ms'));
      button('Default', () => s.style.removeProperty('--war-dock-motion'));
    },
    code: "button('Slow', () => s.style.setProperty('--war-dock-motion', '600ms'));\nbutton('Default', () => s.style.removeProperty('--war-dock-motion'));",
  },
);
