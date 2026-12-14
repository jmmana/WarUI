import { html } from 'lit';
import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A05-F22',
  'Custom header template',
  'Replaces the header layout via headerTemplate while exposing view, visibleRange, canPrev/canNext, and navigation actions.',
  {
    setup: async (demo) => {
      const { s } = demo;
      s.viewYear = 2025;
      s.headerTemplate = (ctx) => html`
        <button type="button" ?disabled=${!ctx.canPrev} @click=${ctx.prev}>Prev</button>
        <span>FY ${ctx.visibleRange.startYear}</span>
        <button type="button" ?disabled=${!ctx.canNext} @click=${ctx.next}>Next</button>
      `;
      s.show();
      await s.updateComplete;
    },
    code: `picker.headerTemplate = (ctx) => html\`<button @click=\${ctx.prev}>Prev</button><span>FY \${ctx.visibleRange.startYear}</span><button @click=\${ctx.next}>Next</button>\`;`,
  },
);
