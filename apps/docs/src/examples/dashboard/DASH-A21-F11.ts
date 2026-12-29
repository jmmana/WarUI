import { dashboardParts } from '@warlockcode/warui/components/dashboard-layout/dashboard-parts';
import { liveDashboard } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A21-F11',
  'Stable part hooks',
  'Every piece of chrome is a shadow part, has a data-part value and a war-dash__ class; partClass adds classes of your own. Stable parts only change in a major version.',
  {
    attributes: { editable: '' },
    code: "war-dashboard-layout::part(tile) { border-width: 2px; }\n\nel.partClass = { tile: 'card' };",
    async setup({ s, log, select, toggle }) {
      await s.updateComplete;
      const names = Object.keys(dashboardParts);
      log(
        Object.entries(dashboardParts)
          .map(([name, stability]) => `${name} (${stability})`)
          .join(', '),
      );
      select('Highlight part', ['none', ...names], 'none', (name) => {
        const parts =
          s.shadowRoot!.querySelectorAll<HTMLElement>('[data-part]');
        for (const el of parts)
          el.style.outline = el.dataset['part'] === name ? '2px dashed' : '';
      });
      toggle('partClass on tiles', false, (on) => {
        s.partClass = on ? { tile: 'card' } : null;
      });
    },
  },
);
