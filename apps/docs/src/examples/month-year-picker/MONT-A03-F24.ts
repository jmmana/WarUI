import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A03-F24',
  'Change events with diffs and cancellable toggles',
  'Emits war-selection-change with added/removed diffs and interaction source, and supports atomic veto via beforeToggle.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.selectionMode = 'multiple';
      let allow = true;
      s.beforeToggle = () => allow;
      s.addEventListener('war-selection-change', (e) => {
        const d = (e as CustomEvent).detail;
        log(JSON.stringify(d));
      });
      s.show();
      await s.updateComplete;
      demo.button('Toggle beforeToggle veto', () => {
        allow = !allow;
        log(`allow=${String(allow)}`);
      });
    },
    code: `picker.beforeToggle = ({ added, removed, source }) => {
  return source !== 'bulk';
};`,
  },
);
