import { html } from 'lit';
import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A04-F22',
  'Custom Cell Templates Per View',
  'Renders custom cell templates and dynamic CSS classes using the per-view cell context while preserving gridcell semantics.',
  {
    setup: async (demo) => {
      const { s } = demo;
      s.viewYear = 2025;
      s.value = '2025-03';
      s.cellClass = (ctx) => (ctx.period.month === 3 ? 'has-data' : '');
      s.cellTemplate = (ctx) =>
        html`<span>${ctx.label}</span>${ctx.period.month === 3 ? html`<span class="dot">•</span>` : ''}`;
      s.show();
      await s.updateComplete;
    },
    code: `picker.cellTemplate = (ctx) => html\`<span>\${ctx.label}</span>\`;`,
  },
);
