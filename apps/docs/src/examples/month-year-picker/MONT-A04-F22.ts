import { html } from 'lit';
import { defineMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default defineMonthYearPickerExample({
  id: 'MONT-A04-F22',
  title: 'Custom Cell Templates Per View',
  description:
    'Renders custom cell templates and dynamic CSS classes using the per-view cell context while preserving gridcell semantics.',
  props: {
    inline: true,
    viewYear: 2025,
    value: '2025-03',
    cellClass: (ctx) => (ctx.period.month === 3 ? 'has-data' : ''),
    cellTemplate: (ctx) =>
      html`<span>${ctx.label}</span>${ctx.period.month === 3 ? html`<span class="dot">•</span>` : ''}`,
  },
});
