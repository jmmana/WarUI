import { liveDashboard } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A09-F23',
  'Edit-mode transition affordances and reduced motion',
  'Moves animate between positions and become instant when the user prefers reduced motion.',
  {
    attributes: { editable: '' },
    code: "el.transitionDuration = 200;\nel.motion = 'reduce';",
    async setup({ s, log, button, range, select }) {
      range('Duration (ms)', 0, 800, 200, (n) => {
        s.transitionDuration = n;
      });
      select('Motion', ['auto', 'reduce', 'full'], 'auto', (v) => {
        s.motion = v as 'auto';
        log('reduced ' + s.reducedMotionActive);
      });
      button('Move orders down', () => {
        s.moveItem('orders', 4, 4);
      });
      button('Move orders up', () => {
        s.moveItem('orders', 4, 0);
      });
    },
  },
);
