import { liveDashboard } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A05-F19',
  'Reduced motion respect',
  'With reduced motion the transition lasts zero milliseconds and the end event fires at once.',
  {
    width: 1100,
    code: "el.motion = 'reduce';\nel.reducedMotionActive; // true",
    async setup({ s, log, button, select, watch }) {
      const show = async () => {
        await s.updateComplete;
        const b = s.getBreakpoint();
        log(
          `${b.name} (${b.columns} cols, ${b.width}px): ` +
            s
              .getLayout()
              .map((p) => `${p.id}@${p.x},${p.y} ${p.w}x${p.h}`)
              .join(' '),
        );
      };
      watch('transition-start', 'transition-end');
      select('Motion', ['auto', 'reduce', 'full'], 'auto', (v) => {
        s.motion = v as 'auto';
        log('reduced: ' + s.reducedMotionActive);
      });
      button('Phone', () => {
        s.containerWidth = 400;
        void show();
      });
      button('Desktop', () => {
        s.containerWidth = 1100;
        void show();
      });
      await show();
    },
  },
);
