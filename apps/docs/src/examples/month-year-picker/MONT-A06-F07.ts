import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A06-F07',
  'isMonthDisabled callback',
  'Evaluates a per-month predicate returning a boolean or { disabled, reason } with min/max short-circuiting and error isolation.',
  {
    setup: async (demo) => {
      const { s } = demo;
      s.viewYear = 2025;
      s.isMonthDisabled = ({ month }) =>
        month % 2 === 1 ? { disabled: true, reason: 'Ledger locked' } : false;
      s.show();
      await s.updateComplete;
    },
    code: `picker.isMonthDisabled = ({ month }) => month % 2 === 1 ? { disabled: true, reason: 'Ledger locked' } : false;`,
  },
);
