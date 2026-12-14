import { liveDashboard } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A11-F16',
  'Reduced-motion compliance',
  'With reduced motion no panel animates. The setting follows the system preference unless it is set on the element.',
  {
    code: "el.motion = 'reduce';",
    async setup({ s, log, button, select }) {
      select('Motion', ['auto', 'reduce', 'full'], 'auto', (v) => {
        s.motion = v as 'auto';
        log('reduced ' + s.reducedMotionActive);
      });
      button('Move orders', () => {
        s.moveItem('orders', 4, 4);
      });
      button('Move back', () => {
        s.moveItem('orders', 4, 0);
      });
    },
  },
);
