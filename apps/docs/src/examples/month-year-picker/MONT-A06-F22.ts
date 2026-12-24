import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';
import { renderCheckbox, renderInput } from '../../lib/month-year-picker-controls.js';
export default warMonthYearPickerExample(
  'MONT-A06-F22',
  'Form integration',
  'In a form the picker sends YYYY-MM under its name, reports validity and returns to defaultValue on reset.',
  {
    setup: async (demo) => {
      const { s, log, stage, el } = demo;
      s.viewYear = 2025;
      s.name = 'period';
      s.defaultValue = '2025-04';
      s.editable = true;
      const form = el('form') as HTMLFormElement;
      form.append(s, el('button', 'Submit', { type: 'submit' }), el('button', 'Reset', { type: 'reset' }));
      stage.append(form);
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        log(`submitted period=${String(new FormData(form).get('period'))}`);
      });
      renderCheckbox(demo, 'required', true, (checked) => {
        s.required = checked;
      });
      renderInput(demo, 'min', 'text', '2025-02', (value) => {
        s.min = value;
      });
      renderInput(demo, 'max', 'text', '2025-10', (value) => {
        s.max = value;
      });
      renderCheckbox(demo, 'noValidate', false, (checked) => {
        form.noValidate = checked;
      });
      demo.button('reportValidity()', () => log(`valid=${s.reportValidity()} ${JSON.stringify(s.validity)}`));
    },
    code: `<form><war-month-year-picker name="period" required min="2025-02"></war-month-year-picker></form>
// value format: YYYY-MM (start/end for a range, one entry per period for several)
// validity: valueMissing, rangeUnderflow, rangeOverflow, customError`,
  },
);
