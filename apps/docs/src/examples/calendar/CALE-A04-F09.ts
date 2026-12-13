import type { Example } from '../../lib/examples.js';
import { calendarFiscalYearOf, calendarFiscalYearRange, calendarQuarterTitle } from '@warlockcode/warui';
import { choice, readout } from '../../lib/calendar-demo.js';

const source = "import { calendarFiscalYearOf, calendarQuarterTitle } from '@warlockcode/warui';\nconst options = { fiscalYearStartMonth: 4, fiscalYearNaming: 'endYear' };\nconsole.log(calendarQuarterTitle(new Date(2025, 4, 1), 'FY{yyyy} Q{q}', options));";

export default {
  featureId: "CALE-A04-F09",
  title: "Fiscal Year & Fiscal Quarter Offset",
  description: "Fiscal years and quarters that start in any month, with FY labels.",
  expectedBehavior: "With fiscalYearStartMonth=4 and endYear naming, Apr 2025 - Mar 2026 is FY2026 and Q1 begins in April.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Function",
      name: "calendarFiscalYearOf",
      description: "Fiscal year label number for a date.",
      type: "(date, options?) => number",
    },
    {
      kind: "Function",
      name: "calendarFiscalYearRange",
      description: "The 12 months of the fiscal year containing a date.",
      type: "(date, options?) => { start: Date; end: Date }",
    },
    {
      kind: "Option",
      name: "fiscalYearStartMonth",
      description: "Month 1-12 the fiscal year starts in.",
      type: "number",
    },
    {
      kind: "Option",
      name: "fiscalYearNaming",
      description: "Name FY by the year it ends or starts in.",
      type: "'endYear' | 'startYear'",
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript module for Blazor interop\n' + source,
  },
  render(target) {
    const doc = target.ownerDocument;
    const out = doc.createElement('pre');
    out.setAttribute('aria-label', 'Result');
    let start = '4';
    let naming = 'endYear';
    const draw = () => {
      const o = { fiscalYearStartMonth: Number(start), fiscalYearNaming: naming as 'endYear' };
      const date = new Date(2025, 4, 10);
      const r = calendarFiscalYearRange(date, o);
      out.textContent = `FY${calendarFiscalYearOf(date, o)}: ${r.start.toDateString()} - ${new Date(r.end.getTime() - 1).toDateString()}\n${calendarQuarterTitle(date, 'FY{yyyy} Q{q}', o)}`;
    };
    target.append(
      choice(doc, 'fiscalYearStartMonth', ['1', '4', '7', '10'], start, (v) => { start = v; draw(); }),
      choice(doc, 'fiscalYearNaming', ['endYear', 'startYear'], naming, (v) => { naming = v; draw(); }),
      out,
    );
    draw();
  },
} satisfies Example;
