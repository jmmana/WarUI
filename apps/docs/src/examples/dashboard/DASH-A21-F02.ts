import { liveDashboard } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A21-F02',
  'Gap and spacing tokens',
  'Gaps and outer padding are CSS tokens the page can change at any time; the gap and padding properties win over them.',
  {
    code: "el.gap = 16;\nel.tokens = { '--war-dash-tile-padding': '12px' };",
    async setup({ s, log, range }) {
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
      range('Column gap (CSS token)', 0, 48, 8, (n) => {
        s.style.setProperty('--war-dash-gap-column', `${n}px`);
        void show();
      });
      range('Row gap (CSS token)', 0, 48, 8, (n) => {
        s.style.setProperty('--war-dash-gap-row', `${n}px`);
        void show();
      });
      range('Outer padding (CSS token)', 0, 32, 0, (n) => {
        s.style.setProperty('--war-dash-padding-outer', `${n}px`);
      });
      range('gap property (wins)', 0, 48, 8, (n) => {
        s.gap = n;
        void show();
      });
      range('Tile padding (px)', 0, 24, 8, (n) => {
        s.tokens = { ...s.tokens, '--war-dash-tile-padding': `${n}px` };
      });
      await show();
    },
  },
);
