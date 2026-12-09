import { liveDashboard, sampleItems } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A05-F12',
  'Stacking order control',
  'While stacked, the order is the reading order, the stackPriority of each panel or the panel id.',
  {
    items: sampleItems().map((p, i) => ({ ...p, stackPriority: 5 - i })),
    code: "el.stackOrder = 'priority'; // panel.stackPriority decides",
    async setup({ s, log, select }) {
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
      s.stackBelow = 'md';
      s.containerWidth = 400;
      select('Order', ['reading', 'priority', 'id'], 'reading', (v) => {
        s.stackOrder = v as 'reading';
        void show();
      });
      await show();
    },
  },
);
