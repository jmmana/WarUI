import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';
import { renderCheckbox, renderInput, syncLiveLog } from '../../lib/month-year-picker-controls.js';
export default warMonthYearPickerExample(
  'MONT-A06-F21',
  'Async availability',
  'Months are busy and cannot be chosen while availability loads; a failure offers Retry, and results are cached per year.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.viewYear = 2025;
      s.inline = true;
      let latency = 800;
      let isFailing = false;
      s.onAvailabilityError = ({ message }) => log(`error: ${message}`);
      renderInput(demo, 'Latency ms', 'range', '800', (value) => {
        latency = Number(value);
      });
      renderCheckbox(demo, 'Simulate error', false, (checked) => {
        isFailing = checked;
      });
      renderCheckbox(demo, 'availabilityCache', true, (checked) => {
        s.availabilityCache = checked;
      });
      s.loadAvailability = (year, signal) =>
        new Promise((resolve, reject) => {
          log(`loading ${year}`);
          const timer = setTimeout(() => {
            if (isFailing) reject(new Error('The server did not answer'));
            else resolve([1 + (year % 5), 6, 7 + (year % 4)]);
          }, latency);
          signal.addEventListener('abort', () => clearTimeout(timer));
        });
      syncLiveLog(demo);
    },
    code: `picker.loadAvailability = (year, signal) => fetch('/months/' + year, { signal }).then((r) => r.json());
picker.onAvailabilityError = ({ message }) => console.log(message);
// picker.loading is true while a load runs`,
  },
);
