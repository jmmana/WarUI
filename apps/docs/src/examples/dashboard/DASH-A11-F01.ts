import { liveDashboard } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A11-F01',
  'Dashboard landmark region with accessible name',
  'The grid is a region with an accessible name taken from the label.',
  {
    code: "el.label = 'Sales overview';",
    async setup({ s, log, button }) {
      const report = () => {
        const g = s.shadowRoot!.querySelector('.grid')!;
        log(
          `role ${g.getAttribute('role')}, name ${g.getAttribute('aria-label')}`,
        );
      };
      button('Rename', () => {
        s.label = 'Sales overview';
        void s.updateComplete.then(report);
      });
      await s.updateComplete;
      report();
    },
  },
);
