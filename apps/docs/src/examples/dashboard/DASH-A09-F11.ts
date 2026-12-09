import { liveDashboard } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A09-F11',
  'Runtime lock toggle in panel chrome',
  'toggleLock locks or unlocks a panel while the dashboard runs and fires war-panel-lock-change.',
  {
    attributes: { editable: '' },
    code: "el.toggleLock('revenue');",
    async setup({ s, button, watch, press }) {
      watch('panel-lock-change');
      for (const p of s.items)
        button(`Toggle ${p.id}`, () => {
          s.toggleLock(p.id);
        });
      button('Try move revenue (keyboard)', () => {
        press('revenue', ' ');
      });
    },
  },
);
