import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';
import { renderSelect } from '../../lib/month-year-picker-controls.js';
export default warMonthYearPickerExample(
  'MONT-A06-F24',
  'High contrast and forced colors',
  'Every cell state has a data-state attribute and a mark that does not depend on color.',
  {
    setup: async (demo) => {
      const { s, log, stage, el } = demo;
      s.viewYear = 2025;
      s.inline = true;
      s.min = '2025-02';
      s.blackoutPeriods = ['2025-04'];
      s.isMonthDisabled = ({ month }) => month === 6;
      s.readOnlyPeriods = ['2025-08'];
      s.value = '2025-04';
      stage.append(el('p', 'Legend: dotted = out of range (Jan); dashed and struck = blackout; dashed = disabled (Jun); double = read-only (Aug); dashed and wavy underline = chosen but not allowed (Apr). Disabled text is dimmed, which contrast rules allow for unavailable controls; the focus ring uses the accent color of the theme.'));
      renderSelect(demo, 'Contrast theme', ['page theme', 'light', 'dark', 'high-contrast'], (value) => {
        if (value === 'page theme') stage.removeAttribute('data-war-theme');
        else stage.setAttribute('data-war-theme', value);
      });
      demo.button('Check forced colors', () => {
        const isForced = demo.doc.defaultView?.matchMedia?.('(forced-colors: active)').matches;
        log(isForced ? 'forced-colors is active' : 'forced-colors is off: turn it on in the system or the browser developer tools');
      });
    },
    code: `war-month-year-picker::part(cell)[data-state='blackout'] { /* your own cue */ }
// data-state: available, out-of-range, blackout, disabled, read-only, invalid-selected`,
  },
);
