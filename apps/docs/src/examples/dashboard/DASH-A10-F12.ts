import { liveDashboard } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A10-F12',
  'Focus restoration after adding a panel',
  'With focus-on-add a newly added panel receives focus, so keyboard users keep their place.',
  {
    attributes: { 'focus-on-add': '' },
    code: "el.focusOnAdd = true;\nel.addItem({ id: 'new', x: 0, y: 8, w: 4, h: 2 });",
    async setup({ s, log, button, toggle, watch }) {
      let n = 0;
      watch('layout-change');
      toggle('Focus new panel', true, (on) => {
        s.focusOnAdd = on;
      });
      button('Add panel', () => {
        n += 1;
        s.addItem({
          id: `new-${n}`,
          title: `New ${n}`,
          content: 'New panel',
          x: 0,
          y: 8,
          w: 4,
          h: 2,
        });
        void s.updateComplete.then(() =>
          setTimeout(() => log('focus ' + s.getFocusedPanelId()), 0),
        );
      });
    },
  },
);
