import { liveDashboard } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A11-F02',
  'Panel group role and accessible name from title',
  'Every panel is a group named by its header title.',
  {
    code: "{ id: 'revenue', title: 'Revenue' }",
    async setup({ s, log }) {
      await s.updateComplete;
      for (const tile of s.shadowRoot!.querySelectorAll('.tile'))
        log(
          `${tile.getAttribute('role')}: ${tile.querySelector('.title')?.textContent?.trim()}`,
        );
    },
  },
);
