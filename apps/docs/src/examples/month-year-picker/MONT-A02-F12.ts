import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A02-F12',
  'Linked vs independent panel navigation',
  'Switches dual-panel navigation between linked consecutive periods and independent panel stepping where right > left.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.selectionMode = 'range';
      s.panels = 2;
      s.panelNavigation = 'independent';
      s.show();
      await s.updateComplete;
      demo.button('Toggle linked/independent', async () => {
        s.panelNavigation =
          s.panelNavigation === 'linked' ? 'independent' : 'linked';
        await s.updateComplete;
        log(`panelNavigation=${s.panelNavigation}`);
      });
    },
    code: `picker.selectionMode = 'range';
picker.panels = 2;
picker.panelNavigation = 'independent';`,
  },
);
