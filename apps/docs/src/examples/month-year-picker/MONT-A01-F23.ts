import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A01-F23',
  'Opt-in local persistence of last-used mode',
  'Persists the last-used mode only when persistMode and persistKey are both set, supporting custom storageAdapter.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      const mem = new Map<string, string>();
      s.persistMode = true;
      s.persistKey = 'demo-myp-mode';
      s.storageAdapter = {
        getItem: (k) => mem.get(k) ?? null,
        setItem: (k, v) => {
          mem.set(k, v);
        },
      };
      s.showModeSwitcher = true;
      await s.updateComplete;
      demo.button('Save quarter mode', () => {
        s.setMode('quarter');
        log(`stored=${mem.get('demo-myp-mode')}`);
      });
    },
    code: `picker.persistMode = true;
picker.persistKey = 'report-picker-mode';`,
  },
);
